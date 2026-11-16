package com.onehub.dto;

import java.util.Map;

public class ActivityDistributionResponse {

    private Map<String, Long> byCategory;
    private Map<String, Long> bySource;

    public ActivityDistributionResponse() {
    }

    public ActivityDistributionResponse(Map<String, Long> byCategory, Map<String, Long> bySource) {
        this.byCategory = byCategory;
        this.bySource = bySource;
    }

    public Map<String, Long> getByCategory() {
        return byCategory;
    }

    public void setByCategory(Map<String, Long> byCategory) {
        this.byCategory = byCategory;
    }

    public Map<String, Long> getBySource() {
        return bySource;
    }

    public void setBySource(Map<String, Long> bySource) {
        this.bySource = bySource;
    }
}
