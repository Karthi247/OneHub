package com.onehub.controller;

import com.onehub.dto.ApiResponse;
import com.onehub.integration.GmailIntegrationService;
import com.onehub.integration.GmailSyncWorker;
import com.onehub.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Map;

@RestController
@RequestMapping("/api/integrations/gmail")
public class GmailIntegrationController {
    private static final Logger logger=LoggerFactory.getLogger(GmailIntegrationController.class);
    private final GmailIntegrationService gmail;
    private final GmailSyncWorker syncWorker;
    private final String frontendUrl;
    public GmailIntegrationController(GmailIntegrationService gmail, GmailSyncWorker syncWorker,
            @Value("${onehub.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.gmail=gmail; this.syncWorker=syncWorker; this.frontendUrl=frontendUrl;
    }

    @GetMapping("/authorize")
    public ResponseEntity<ApiResponse<Map<String,String>>> authorize(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success("Gmail authorization URL created",
                Map.of("authorizationUrl",gmail.authorizationUrl(principal.getId()))));
    }

    @GetMapping("/callback")
    public RedirectView callback(@RequestParam(required=false) String code,
            @RequestParam(required=false) String state, @RequestParam(required=false) String error) {
        String result;
        try {
            if (error != null) {
                if ("access_denied".equals(error)) {
                    gmail.cancelAuthorization(state);
                    result="cancelled";
                } else {
                    gmail.failAuthorization(state);
                    result="error";
                }
            } else {
                Long integrationId=gmail.completeAuthorization(code,state);
                syncWorker.syncInitial(integrationId);
                result="connected";
            }
        } catch (Exception e) {
            try { gmail.failAuthorization(state); } catch (Exception ignored) { /* invalid state is rejected */ }
            logger.warn("Gmail authorization flow failed: {}", e.getClass().getSimpleName()); result="error";
        }
        return new RedirectView(frontendUrl + "/integrations?gmail=" + result);
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String,Object>>> status(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success("Gmail status retrieved",gmail.status(principal.getId())));
    }

    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<Map<String,Object>>> sync(@AuthenticationPrincipal UserPrincipal principal) {
        gmail.syncUser(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Gmail synchronization finished",gmail.status(principal.getId())));
    }

    @DeleteMapping("/disconnect")
    public ResponseEntity<ApiResponse<Void>> disconnect(@AuthenticationPrincipal UserPrincipal principal) {
        gmail.disconnect(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Gmail disconnected"));
    }
}
