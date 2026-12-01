package com.workpulse.websocket;

import com.workpulse.dto.ChatDtos.ChatMessageResponse;
import com.workpulse.dto.ChatDtos.SendTextMessageRequest;
import com.workpulse.security.CustomUserDetails;
import com.workpulse.service.ChatService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;

    public ChatWebSocketController(ChatService chatService) {
        this.chatService = chatService;
    }

    @MessageMapping("/chat.send.{groupId}")
    public ChatMessageResponse handleMessage(
            @DestinationVariable Long groupId,
            SendTextMessageRequest payload,
            Principal principal
    ) {
        CustomUserDetails details = (CustomUserDetails) ((UsernamePasswordAuthenticationToken) principal).getPrincipal();
        return chatService.sendMessage(groupId, details.getId(), payload.content(), null);
    }
}
