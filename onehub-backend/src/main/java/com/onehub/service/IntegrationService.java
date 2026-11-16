package com.onehub.service;

import com.onehub.dto.ConnectIntegrationRequest;
import com.onehub.dto.IntegrationResponse;

import java.util.List;
import java.util.Map;

public interface IntegrationService {
    List<Map<String, Object>> getIntegrations(Long userId);
    IntegrationResponse getIntegration(Long userId, String provider);
    IntegrationResponse connectIntegration(Long userId, String provider, ConnectIntegrationRequest request);
    void disconnectIntegration(Long userId, String provider);
    IntegrationResponse syncIntegration(Long userId, String provider);
    Map<String, Object> getIntegrationStatus(Long userId);
}
