package com.academiacrm.controller;

import com.academiacrm.model.Lead;
import com.academiacrm.repository.LeadRepository;
import com.academiacrm.service.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadRepository leadRepository;
    private final AiService aiService;

    public LeadController(LeadRepository leadRepository, AiService aiService) {
        this.leadRepository = leadRepository;
        this.aiService = aiService;
    }

    @GetMapping
    public List<Lead> getAllLeads() {
        return leadRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Lead> getLeadById(@PathVariable Long id) {
        return leadRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Lead createLead(@RequestBody Lead lead) {
        lead.setCreatedDate(LocalDateTime.now());
        lead.setUpdatedDate(LocalDateTime.now());
        
        // Calculate priority score initially
        int score = aiService.calculateScoreAndInsights(lead).getPriorityScore();
        lead.setPriorityScore(score);
        
        return leadRepository.save(lead);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Lead> updateLead(@PathVariable Long id, @RequestBody Lead leadDetails) {
        return leadRepository.findById(id).map(lead -> {
            lead.setInstitutionName(leadDetails.getInstitutionName());
            lead.setLocation(leadDetails.getLocation());
            lead.setInstitutionType(leadDetails.getInstitutionType());
            lead.setStudentStrength(leadDetails.getStudentStrength());
            lead.setWebsite(leadDetails.getWebsite());
            lead.setContactPerson(leadDetails.getContactPerson());
            lead.setDesignation(leadDetails.getDesignation());
            lead.setEmail(leadDetails.getEmail());
            lead.setPhoneNumber(leadDetails.getPhoneNumber());
            lead.setProgramInterest(leadDetails.getProgramInterest());
            lead.setLeadSource(leadDetails.getLeadSource());
            lead.setLeadStatus(leadDetails.getLeadStatus());
            lead.setAssignedExecutive(leadDetails.getAssignedExecutive());
            lead.setNotes(leadDetails.getNotes());
            lead.setUpdatedDate(LocalDateTime.now());
            
            // Recalculate priority score on update
            int score = aiService.calculateScoreAndInsights(lead).getPriorityScore();
            lead.setPriorityScore(score);
            
            Lead savedLead = leadRepository.save(lead);
            return ResponseEntity.ok(savedLead);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/stage")
    public ResponseEntity<Lead> updateLeadStage(@PathVariable Long id, @RequestBody String newStatus) {
        // Clean up status string from quotes if sent as plain text JSON
        final String cleanStatus = newStatus.replace("\"", "").trim();
        return leadRepository.findById(id).map(lead -> {
            lead.setLeadStatus(cleanStatus);
            lead.setUpdatedDate(LocalDateTime.now());
            
            // Recalculate priority score on stage move
            int score = aiService.calculateScoreAndInsights(lead).getPriorityScore();
            lead.setPriorityScore(score);
            
            Lead savedLead = leadRepository.save(lead);
            return ResponseEntity.ok(savedLead);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLead(@PathVariable Long id) {
        return leadRepository.findById(id).map(lead -> {
            leadRepository.delete(lead);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
