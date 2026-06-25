package com.academiacrm;

import com.academiacrm.model.*;
import com.academiacrm.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.LocalDateTime;
import java.util.List;

@SpringBootApplication
public class AcademiaCrmApplication {

    public static void main(String[] args) {
        SpringApplication.run(AcademiaCrmApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedDatabase(
            UserRepository userRepository,
            LeadRepository leadRepository,
            MeetingRepository meetingRepository,
            ProposalRepository proposalRepository,
            FollowUpRepository followUpRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // Only seed if empty
            if (userRepository.count() == 0) {
                // Seed Users
                userRepository.save(User.builder()
                        .name("Admin User")
                        .email("admin@academia.com")
                        .password(passwordEncoder.encode("admin123"))
                        .role("Administrator")
                        .build());
                userRepository.save(User.builder()
                        .name("Rahul Sharma")
                        .email("rahul@academia.com")
                        .password(passwordEncoder.encode("exec123"))
                        .role("Sales Executive")
                        .build());
                userRepository.save(User.builder()
                        .name("Priya Patel")
                        .email("priya@academia.com")
                        .password(passwordEncoder.encode("exec123"))
                        .role("Sales Executive")
                        .build());

                // Seed Leads (12 realistic B2B academia leads)
                leadRepository.save(Lead.builder()
                        .institutionName("IIT Bombay")
                        .location("Mumbai, Maharashtra, India")
                        .institutionType("University")
                        .studentStrength(12000)
                        .website("https://iitb.ac.in")
                        .contactPerson("Dr. Suresh Kumar")
                        .designation("Dean of Academics")
                        .email("suresh.kumar@iitb.ac.in")
                        .phoneNumber("+91-9876543210")
                        .programInterest("AI & Machine Learning Training")
                        .leadSource("LinkedIn")
                        .leadStatus("Negotiation")
                        .assignedExecutive("Rahul Sharma")
                        .notes("Very interested in AI curriculum for B.Tech final year students. Decision expected this month.")
                        .priorityScore(92)
                        .createdDate(LocalDateTime.now().minusDays(60))
                        .updatedDate(LocalDateTime.now().minusDays(5))
                        .build());

                leadRepository.save(Lead.builder()
                        .institutionName("VIT Vellore")
                        .location("Vellore, Tamil Nadu, India")
                        .institutionType("University")
                        .studentStrength(50000)
                        .website("https://vit.ac.in")
                        .contactPerson("Prof. Ananya Krishnan")
                        .designation("HOD - Computer Science")
                        .email("ananya.k@vit.ac.in")
                        .phoneNumber("+91-9845612378")
                        .programInterest("Full Stack Development")
                        .leadSource("Referral")
                        .leadStatus("Proposal Sent")
                        .assignedExecutive("Priya Patel")
                        .notes("Largest private university in India. Wants full stack bootcamp for 500+ students.")
                        .priorityScore(88)
                        .createdDate(LocalDateTime.now().minusDays(45))
                        .updatedDate(LocalDateTime.now().minusDays(7))
                        .build());

                leadRepository.save(Lead.builder()
                        .institutionName("Delhi Technological University")
                        .location("New Delhi, Delhi, India")
                        .institutionType("University")
                        .studentStrength(8500)
                        .website("https://dtu.ac.in")
                        .contactPerson("Dr. Rajesh Gupta")
                        .designation("Training & Placement Officer")
                        .email("rajesh.gupta@dtu.ac.in")
                        .phoneNumber("+91-9711234567")
                        .programInterest("Placement Preparation")
                        .leadSource("Conference")
                        .leadStatus("Meeting Scheduled")
                        .assignedExecutive("Arjun Sharma")
                        .notes("Met at TechEdu Conference 2024. Looking for placement training for 2000+ final year students.")
                        .priorityScore(79)
                        .createdDate(LocalDateTime.now().minusDays(30))
                        .updatedDate(LocalDateTime.now().minusDays(10))
                        .build());

                leadRepository.save(Lead.builder()
                        .institutionName("SRM Institute of Science and Technology")
                        .location("Chennai, Tamil Nadu, India")
                        .institutionType("University")
                        .studentStrength(45000)
                        .website("https://srmist.edu.in")
                        .contactPerson("Dr. Kavitha Menon")
                        .designation("Director - Industry Relations")
                        .email("kavitha.m@srmist.edu.in")
                        .phoneNumber("+91-9944556677")
                        .programInterest("Cloud Computing")
                        .leadSource("Website Inquiry")
                        .leadStatus("Contacted")
                        .assignedExecutive("Meera Nair")
                        .notes("Sent initial inquiry via website. Follow-up call done, interested in AWS certification program.")
                        .priorityScore(71)
                        .createdDate(LocalDateTime.now().minusDays(20))
                        .updatedDate(LocalDateTime.now().minusDays(2))
                        .build());

                leadRepository.save(Lead.builder()
                        .institutionName("Pune Institute of Computer Technology")
                        .location("Pune, Maharashtra, India")
                        .institutionType("Engineering College")
                        .studentStrength(3200)
                        .website("https://pict.edu")
                        .contactPerson("Prof. Vikram Joshi")
                        .designation("Principal")
                        .email("principal@pict.edu")
                        .phoneNumber("+91-9890123456")
                        .programInterest("Data Science")
                        .leadSource("Cold Calling")
                        .leadStatus("Closed Won")
                        .assignedExecutive("Rahul Sharma")
                        .notes("Successfully closed! 3-month Data Science program for 200 students. Contract signed.")
                        .priorityScore(95)
                        .createdDate(LocalDateTime.now().minusDays(80))
                        .updatedDate(LocalDateTime.now().minusDays(20))
                        .build());

                leadRepository.save(Lead.builder()
                        .institutionName("Amity University Noida")
                        .location("Noida, Uttar Pradesh, India")
                        .institutionType("University")
                        .studentStrength(30000)
                        .website("https://amity.edu")
                        .contactPerson("Dr. Sunita Verma")
                        .designation("Vice Chancellor")
                        .email("sunita.v@amity.edu")
                        .phoneNumber("+91-9876001234")
                        .programInterest("Cyber Security")
                        .leadSource("LinkedIn")
                        .leadStatus("New Lead")
                        .assignedExecutive("Karthik Rajan")
                        .notes("Found on LinkedIn. Large campus, high budget potential.")
                        .priorityScore(65)
                        .createdDate(LocalDateTime.now().minusDays(15))
                        .updatedDate(LocalDateTime.now().minusDays(15))
                        .build());

                // Seed Meetings (matching frontend mock data)
                meetingRepository.save(Meeting.builder()
                        .title("AI Training Program Discussion")
                        .institutionName("IIT Bombay")
                        .date(LocalDateTime.now().plusDays(2).toLocalDate().toString())
                        .time("10:00")
                        .mode("Online")
                        .link("https://meet.google.com/abc-defg-hij")
                        .attendees("Dr. Suresh Kumar, Rahul Sharma, VP Sales")
                        .notes("Demo AI curriculum, discuss pricing for 500 students")
                        .outcome("")
                        .status("Upcoming")
                        .build());

                meetingRepository.save(Meeting.builder()
                        .title("Full Stack Bootcamp Proposal Review")
                        .institutionName("VIT Vellore")
                        .date(LocalDateTime.now().minusDays(3).toLocalDate().toString())
                        .time("14:30")
                        .mode("Online")
                        .link("https://zoom.us/j/123456789")
                        .attendees("Prof. Ananya Krishnan, Priya Patel")
                        .notes("Review submitted proposal, negotiate batch size")
                        .outcome("Positive response, requesting discount for 600+ students")
                        .status("Completed")
                        .build());

                meetingRepository.save(Meeting.builder()
                        .title("Campus Visit - Placement Training")
                        .institutionName("Delhi Technological University")
                        .date(LocalDateTime.now().plusDays(5).toLocalDate().toString())
                        .time("11:00")
                        .mode("Offline")
                        .link("")
                        .attendees("Dr. Rajesh Gupta, Arjun Sharma, Training Head")
                        .notes("Campus demo, meet key stakeholders")
                        .outcome("")
                        .status("Upcoming")
                        .build());

                // Seed Proposals
                proposalRepository.save(Proposal.builder()
                        .proposalNumber("PROP-2024-001")
                        .institution("VIT Vellore")
                        .program("Full Stack Development Bootcamp")
                        .pricing(850000)
                        .proposalDate(LocalDateTime.now().minusDays(15).toLocalDate().toString())
                        .expiryDate(LocalDateTime.now().plusDays(15).toLocalDate().toString())
                        .status("Under Review")
                        .notes("Batch of 500 students, 4 months intensive")
                        .build());

                proposalRepository.save(Proposal.builder()
                        .proposalNumber("PROP-2024-002")
                        .institution("BITS Pilani")
                        .program("Faculty Development Program - AI/ML")
                        .pricing(320000)
                        .proposalDate(LocalDateTime.now().minusDays(10).toLocalDate().toString())
                        .expiryDate(LocalDateTime.now().plusDays(20).toLocalDate().toString())
                        .status("Sent")
                        .notes("20 faculty members, 2 weeks residential program")
                        .build());

                proposalRepository.save(Proposal.builder()
                        .proposalNumber("PROP-2024-003")
                        .institution("PICT Pune")
                        .program("Data Science Program")
                        .pricing(380000)
                        .proposalDate(LocalDateTime.now().minusDays(30).toLocalDate().toString())
                        .expiryDate(LocalDateTime.now().minusDays(10).toLocalDate().toString())
                        .status("Accepted")
                        .notes("Contract signed! 200 students, 3 months")
                        .build());

                // Seed Follow-ups
                followUpRepository.save(FollowUp.builder()
                        .leadId(1L)
                        .institutionName("IIT Bombay")
                        .type("Call")
                        .dueDate(LocalDateTime.now().plusDays(2).toLocalDate().toString())
                        .dueTime("10:00")
                        .assignedTo("Rahul Sharma")
                        .notes("Call to confirm negotiation terms and final pricing")
                        .status("Pending")
                        .priority("High")
                        .build());

                followUpRepository.save(FollowUp.builder()
                        .leadId(2L)
                        .institutionName("VIT Vellore")
                        .type("Email")
                        .dueDate(LocalDateTime.now().plusDays(1).toLocalDate().toString())
                        .dueTime("09:00")
                        .assignedTo("Priya Patel")
                        .notes("Send revised proposal with 10% discount")
                        .status("Pending")
                        .priority("High")
                        .build());

                // Seed Notifications
                notificationRepository.save(Notification.builder()
                        .type("lead_assigned")
                        .title("New Lead Assigned")
                        .message("Amity University Noida has been assigned to you")
                        .time(LocalDateTime.now().minusHours(2))
                        .isRead(false)
                        .priority("medium")
                        .icon("UserPlus")
                        .build());

                notificationRepository.save(Notification.builder()
                        .type("followup_due")
                        .title("Follow-Up Due Today")
                        .message("Call scheduled with IIT Bombay — Rahul Sharma")
                        .time(LocalDateTime.now().minusHours(5))
                        .isRead(false)
                        .priority("high")
                        .icon("Bell")
                        .build());
            }
        };
    }
}
