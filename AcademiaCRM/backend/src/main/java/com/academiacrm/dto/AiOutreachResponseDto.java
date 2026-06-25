package com.academiacrm.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiOutreachResponseDto {
    private String subject;
    private String body;
}
