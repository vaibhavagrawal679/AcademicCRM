package com.academiacrm.controller;

import com.academiacrm.model.Proposal;
import com.academiacrm.repository.ProposalRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/proposals")
public class ProposalController {

    private final ProposalRepository proposalRepository;

    public ProposalController(ProposalRepository proposalRepository) {
        this.proposalRepository = proposalRepository;
    }

    @GetMapping
    public List<Proposal> getAllProposals() {
        return proposalRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Proposal> getProposalById(@PathVariable Long id) {
        return proposalRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Proposal createProposal(@RequestBody Proposal proposal) {
        if (proposal.getProposalNumber() == null || proposal.getProposalNumber().trim().isEmpty()) {
            long count = proposalRepository.count();
            proposal.setProposalNumber(String.format("PROP-2024-%03d", count + 1));
        }
        if (proposal.getStatus() == null || proposal.getStatus().trim().isEmpty()) {
            proposal.setStatus("Draft");
        }
        return proposalRepository.save(proposal);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Proposal> updateProposal(@PathVariable Long id, @RequestBody Proposal proposalDetails) {
        return proposalRepository.findById(id).map(proposal -> {
            proposal.setInstitution(proposalDetails.getInstitution());
            proposal.setProgram(proposalDetails.getProgram());
            proposal.setPricing(proposalDetails.getPricing());
            proposal.setProposalDate(proposalDetails.getProposalDate());
            proposal.setExpiryDate(proposalDetails.getExpiryDate());
            proposal.setStatus(proposalDetails.getStatus());
            proposal.setNotes(proposalDetails.getNotes());
            
            Proposal savedProposal = proposalRepository.save(proposal);
            return ResponseEntity.ok(savedProposal);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProposal(@PathVariable Long id) {
        return proposalRepository.findById(id).map(proposal -> {
            proposalRepository.delete(proposal);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
