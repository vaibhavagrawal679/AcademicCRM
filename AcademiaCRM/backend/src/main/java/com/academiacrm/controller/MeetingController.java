package com.academiacrm.controller;

import com.academiacrm.model.Meeting;
import com.academiacrm.repository.MeetingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingRepository meetingRepository;

    public MeetingController(MeetingRepository meetingRepository) {
        this.meetingRepository = meetingRepository;
    }

    @GetMapping
    public List<Meeting> getAllMeetings() {
        return meetingRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Meeting> getMeetingById(@PathVariable Long id) {
        return meetingRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Meeting createMeeting(@RequestBody Meeting meeting) {
        if (meeting.getStatus() == null || meeting.getStatus().trim().isEmpty()) {
            meeting.setStatus("Upcoming");
        }
        return meetingRepository.save(meeting);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Meeting> updateMeeting(@PathVariable Long id, @RequestBody Meeting meetingDetails) {
        return meetingRepository.findById(id).map(meeting -> {
            meeting.setTitle(meetingDetails.getTitle());
            meeting.setInstitutionName(meetingDetails.getInstitutionName());
            meeting.setDate(meetingDetails.getDate());
            meeting.setTime(meetingDetails.getTime());
            meeting.setMode(meetingDetails.getMode());
            meeting.setLink(meetingDetails.getLink());
            meeting.setAttendees(meetingDetails.getAttendees());
            meeting.setNotes(meetingDetails.getNotes());
            meeting.setOutcome(meetingDetails.getOutcome());
            meeting.setStatus(meetingDetails.getStatus());
            
            Meeting savedMeeting = meetingRepository.save(meeting);
            return ResponseEntity.ok(savedMeeting);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMeeting(@PathVariable Long id) {
        return meetingRepository.findById(id).map(meeting -> {
            meetingRepository.delete(meeting);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
