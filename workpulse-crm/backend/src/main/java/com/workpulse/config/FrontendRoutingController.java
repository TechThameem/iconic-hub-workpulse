package com.workpulse.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendRoutingController {

    @GetMapping({
        "/login",
        "/register-request",
        "/change-password",
        "/dashboard",
        "/sod",
        "/eod",
        "/reports",
        "/profile",
        "/chat",
        "/settings",
        "/admin/dashboard",
        "/admin/daily-reports",
        "/admin/employees",
        "/admin/requests"
    })
    public String forwardToFrontend() {
        return "forward:/index.html";
    }
}
