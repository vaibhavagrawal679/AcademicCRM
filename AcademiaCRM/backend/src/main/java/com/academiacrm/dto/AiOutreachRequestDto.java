package com.academiacrm.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiOutreachRequestDto {
    private Long leadId;
    private String emailType;
    private String tone;
    private String customInstruction;
}
