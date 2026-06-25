package com.academiacrm.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiScoreResponseDto {
    private int priorityScore;
    private Map<String, Integer> breakdown;
    private List<String> insights;
    private String nextBestAction;
}
