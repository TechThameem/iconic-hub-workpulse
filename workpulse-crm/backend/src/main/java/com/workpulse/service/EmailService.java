
package com.workpulse.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendTemporaryPassword(
            String recipientEmail,
            String fullName,
            String temporaryPassword) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);
        message.setSubject("Your Iconic Hub WorkPulse Temporary Password");

        message.setText(
                "Hello " + fullName + ",\n\n" +
                        "Your temporary password is: " + temporaryPassword + "\n\n" +
                        "Please log in and change your password immediately.\n\n" +
                        "Regards,\nIconic Hub Team");

        mailSender.send(message);
    }
}
