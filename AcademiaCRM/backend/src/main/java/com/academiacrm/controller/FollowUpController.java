package com.academiacrm.controller;

import com.academiacrm.model.FollowUp;
import com.academiacrm.repository.FollowUpRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/follow-ups")
public class FollowUpController {

    private final FollowUpRepository followUpRepository;

    public FollowUpController(FollowUpRepository followUpRepository) {
        this.followUpRepository = followUpRepository;
    }

    @GetMapping
    public List<FollowUp> getAllFollowUps() {
        return followUpRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<FollowUp> getFollowUpById(@PathVariable Long id) {
        return followUpRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public FollowUp createFollowUp(@RequestBody FollowUp followUp) {
        if (followUp.getStatus() == null || followUp.getStatus().trim().isEmpty()) {
            followUp.setStatus("Pending");
        }
        return followUpRepository.save(followUp);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FollowUp> updateFollowUp(@PathVariable Long id, @RequestBody FollowUp followUpDetails) {
        return followUpRepository.findById(id).map(followUp -> {
            followUp.setLeadId(followUpDetails.getLeadId());
            followUp.setInstitutionName(followUpDetails.getInstitutionName());
            followUp.setType(followUpDetails.getType());
            followUp.setDueDate(followUpDetails.getDueDate());
            followUp.setDueTime(followUpDetails.getDueTime());
            followUp.setAssignedTo(followUpDetails.getAssignedTo());
            followUp.setNotes(followUpDetails.getNotes());
            followUp.setStatus(followUpDetails.getStatus());
            followUp.setPriority(followUpDetails.getPriority());
            
            FollowUp savedFollowUp = followUpRepository.save(followUp);
            return ResponseEntity.ok(savedFollowUp);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFollowUp(@PathVariable Long id) {
        return followUpRepository.findById(id).map(followUp -> {
            followUpRepository.delete(followUp);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
