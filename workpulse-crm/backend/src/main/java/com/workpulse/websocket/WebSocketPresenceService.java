package com.workpulse.websocket;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class WebSocketPresenceService {

    private final Set<String> onlineEmails = ConcurrentHashMap.newKeySet();

    @EventListener
    public void handleConnect(SessionConnectedEvent event) {
        Principal user = event.getUser();
        if (user != null) {
            onlineEmails.add(user.getName().toLowerCase());
        }
    }

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        Principal user = event.getUser();
        if (user != null) {
            onlineEmails.remove(user.getName().toLowerCase());
        }
    }

    public boolean isOnline(String email) {
        return email != null && onlineEmails.contains(email.toLowerCase());
    }
}
