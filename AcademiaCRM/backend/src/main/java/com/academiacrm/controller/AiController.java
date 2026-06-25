package com.academiacrm.controller;

import com.academiacrm.dto.AiOutreachRequestDto;
import com.academiacrm.dto.AiOutreachResponseDto;
import com.academiacrm.dto.AiScoreResponseDto;
import com.academiacrm.model.Lead;
import com.academiacrm.repository.LeadRepository;
import com.academiacrm.service.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final LeadRepository leadRepository;
    private final AiService aiService;

    public AiController(LeadRepository leadRepository, AiService aiService) {
        this.leadRepository = leadRepository;
        this.aiService = aiService;
    }

    @GetMapping("/lead/{id}/score")
    public ResponseEntity<AiScoreResponseDto> getLeadScore(@PathVariable Long id) {
        return leadRepository.findById(id)
                .map(lead -> ResponseEntity.ok(aiService.calculateScoreAndInsights(lead)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/outreach")
    public ResponseEntity<AiOutreachResponseDto> generateOutreach(@RequestBody AiOutreachRequestDto request) {
        if (request.getLeadId() == null) {
            return ResponseEntity.badRequest().build();
        }
        return leadRepository.findById(request.getLeadId())
                .map(lead -> ResponseEntity.ok(aiService.generateOutreach(lead, request)))
                .orElse(ResponseEntity.notFound().build());
    }
}
