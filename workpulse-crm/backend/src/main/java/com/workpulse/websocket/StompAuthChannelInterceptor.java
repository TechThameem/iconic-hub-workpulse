package com.workpulse.websocket;

import com.workpulse.exception.ForbiddenException;
import com.workpulse.repository.ChatGroupMemberRepository;
import com.workpulse.security.CustomUserDetails;
import com.workpulse.security.CustomUserDetailsService;
import com.workpulse.security.JwtService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class StompAuthChannelInterceptor implements ChannelInterceptor {

    private static final Pattern GROUP_TOPIC_PATTERN = Pattern.compile("^/topic/groups/(\\d+)$");
    private static final Pattern GROUP_APP_PATTERN = Pattern.compile("^/app/chat\\.send\\.(\\d+)$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final ChatGroupMemberRepository memberRepository;

    public StompAuthChannelInterceptor(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService,
            ChatGroupMemberRepository memberRepository
    ) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.memberRepository = memberRepository;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new ForbiddenException("Missing WebSocket authorization token");
            }
            String token = authHeader.substring(7);
            String email = jwtService.extractEmail(token);
            CustomUserDetails details = (CustomUserDetails) userDetailsService.loadUserByUsername(email);
            if (!jwtService.isTokenValid(token, details)) {
                throw new ForbiddenException("Invalid WebSocket authorization token");
            }
            accessor.setUser(new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities()));
        } else if (StompCommand.SUBSCRIBE.equals(command) || StompCommand.SEND.equals(command)) {
            if (!(accessor.getUser() instanceof UsernamePasswordAuthenticationToken auth)
                    || !(auth.getPrincipal() instanceof CustomUserDetails details)) {
                throw new ForbiddenException("Unauthenticated WebSocket operation");
            }
            String dest = accessor.getDestination();
            if (dest != null) {
                Matcher topicMatcher = GROUP_TOPIC_PATTERN.matcher(dest);
                Matcher appMatcher = GROUP_APP_PATTERN.matcher(dest);
                Long groupId = null;
                if (topicMatcher.matches()) {
                    groupId = Long.parseLong(topicMatcher.group(1));
                } else if (appMatcher.matches()) {
                    groupId = Long.parseLong(appMatcher.group(1));
                }
                if (groupId != null && !memberRepository.existsByGroupIdAndUserId(groupId, details.getId())) {
                    throw new ForbiddenException("You are not a member of this chat group");
                }
            }
        }
        return message;
    }
}
