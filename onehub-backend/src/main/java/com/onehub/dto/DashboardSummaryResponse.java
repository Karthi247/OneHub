package com.onehub.dto;

import java.util.Map;

public class DashboardSummaryResponse {

    private long totalActivities;
    private long unreadActivities;
    private long importantActivities;
    private long connectedIntegrations;
    private Map<String, Long> categoryDistribution;
    private Map<String, Long> sourceDistribution;

    public DashboardSummaryResponse() {
    }

    public DashboardSummaryResponse(long totalActivities, long unreadActivities,
                                    long importantActivities, long connectedIntegrations,
                                    Map<String, Long> categoryDistribution,
                                    Map<String, Long> sourceDistribution) {
        this.totalActivities = totalActivities;
        this.unreadActivities = unreadActivities;
        this.importantActivities = importantActivities;
        this.connectedIntegrations = connectedIntegrations;
        this.categoryDistribution = categoryDistribution;
        this.sourceDistribution = sourceDistribution;
    }

    public long getTotalActivities() {
        return totalActivities;
    }

    public void setTotalActivities(long totalActivities) {
        this.totalActivities = totalActivities;
    }

    public long getUnreadActivities() {
        return unreadActivities;
    }

    public void setUnreadActivities(long unreadActivities) {
        this.unreadActivities = unreadActivities;
    }

    public long getImportantActivities() {
        return importantActivities;
    }

    public void setImportantActivities(long importantActivities) {
        this.importantActivities = importantActivities;
    }

    public long getConnectedIntegrations() {
        return connectedIntegrations;
    }

    public void setConnectedIntegrations(long connectedIntegrations) {
        this.connectedIntegrations = connectedIntegrations;
    }

    public Map<String, Long> getCategoryDistribution() {
        return categoryDistribution;
    }

    public void setCategoryDistribution(Map<String, Long> categoryDistribution) {
        this.categoryDistribution = categoryDistribution;
    }

    public Map<String, Long> getSourceDistribution() {
        return sourceDistribution;
    }

    public void setSourceDistribution(Map<String, Long> sourceDistribution) {
        this.sourceDistribution = sourceDistribution;
    }
}
