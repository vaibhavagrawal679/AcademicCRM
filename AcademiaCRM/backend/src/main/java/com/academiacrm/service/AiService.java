package com.academiacrm.service;

import com.academiacrm.dto.AiOutreachRequestDto;
import com.academiacrm.dto.AiOutreachResponseDto;
import com.academiacrm.dto.AiScoreResponseDto;
import com.academiacrm.model.Lead;
import com.theokanning.openapi.completion.chat.*;
import com.theokanning.openapi.service.OpenAiService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.util.*;

@Service
public class AiService {

    @Value("${openai.api-key:}")
    private String apiKey;

    public AiScoreResponseDto calculateScoreAndInsights(Lead lead) {
        int score = computeRulesBasedScore(lead);
        List<String> insights = generateRulesBasedInsights(lead, score);
        String nextBestAction = generateRulesBasedNextAction(lead, score);

        // Try to use OpenAI if key is configured
        if (apiKey != null && !apiKey.trim().isEmpty() && !apiKey.equals("your-openai-api-key")) {
            try {
                OpenAiService service = new OpenAiService(apiKey, Duration.ofSeconds(10));
                String prompt = String.format(
                    "Analyze this B2B university outreach lead and generate high-quality sales insights.\n" +
                    "Institution: %s\nLocation: %s\nType: %s\nStudent Strength: %d\nProgram Interest: %s\nLead Source: %s\nLead Status: %s\nNotes: %s\n\n" +
                    "Return exactly a JSON object in this format (no other text):\n" +
                    "{\n" +
                    "  \"priorityScore\": <integer 0-100>,\n" +
                    "  \"insights\": [\"insight 1\", \"insight 2\", \"insight 3\"],\n" +
                    "  \"nextBestAction\": \"action string\"\n" +
                    "}",
                    lead.getInstitutionName(), lead.getLocation(), lead.getInstitutionType(),
                    lead.getStudentStrength(), lead.getProgramInterest(), lead.getLeadSource(),
                    lead.getLeadStatus(), lead.getNotes()
                );

                ChatCompletionRequest request = ChatCompletionRequest.builder()
                        .model("gpt-3.5-turbo")
                        .messages(Collections.singletonList(new ChatMessage("user", prompt)))
                        .temperature(0.3)
                        .maxTokens(400)
                        .build();

                ChatCompletionResult result = service.createChatCompletion(request);
                String content = result.getChoices().get(0).getMessage().getContent();
                
                // Very simple parsing for JSON (in production, use Jackson, but here we can extract values if JSON matches)
                // We will fall back if JSON parsing fails.
                if (content.contains("\"priorityScore\"") && content.contains("\"insights\"")) {
                    // Extract fields manually to avoid dependency issues if needed, or use ObjectMapper
                    // For safety, let's keep the rules-based breakdown but override the score and insights from GPT.
                    int gptScore = extractJsonInteger(content, "priorityScore", score);
                    List<String> gptInsights = extractJsonStringList(content, "insights", insights);
                    String gptAction = extractJsonString(content, "nextBestAction", nextBestAction);
                    
                    return AiScoreResponseDto.builder()
                            .priorityScore(gptScore)
                            .breakdown(computeBreakdown(lead))
                            .insights(gptInsights)
                            .nextBestAction(gptAction)
                            .build();
                }
            } catch (Exception e) {
                // Fall back to rule-based on any OpenAI error
            }
        }

        return AiScoreResponseDto.builder()
                .priorityScore(score)
                .breakdown(computeBreakdown(lead))
                .insights(insights)
                .nextBestAction(nextBestAction)
                .build();
    }

    public AiOutreachResponseDto generateOutreach(Lead lead, AiOutreachRequestDto req) {
        String type = req.getEmailType().toLowerCase();
        String tone = req.getTone().toLowerCase();
        String custom = req.getCustomInstruction();

        // Try using OpenAI if configured
        if (apiKey != null && !apiKey.trim().isEmpty() && !apiKey.equals("your-openai-api-key")) {
            try {
                OpenAiService service = new OpenAiService(apiKey, Duration.ofSeconds(12));
                String prompt = String.format(
                    "You are an expert sales executive. Write a highly personalized outreach email to:\n" +
                    "Contact: %s (%s) at %s\n" +
                    "Interest: %s\n" +
                    "Email Type: %s (tone: %s)\n" +
                    "Additional Instructions: %s\n\n" +
                    "Return exactly a JSON object in this format (no other text):\n" +
                    "{\n" +
                    "  \"subject\": \"email subject\",\n" +
                    "  \"body\": \"email body\"\n" +
                    "}",
                    lead.getContactPerson(), lead.getDesignation(), lead.getInstitutionName(),
                    lead.getProgramInterest(), type, tone, custom != null ? custom : "none"
                );

                ChatCompletionRequest request = ChatCompletionRequest.builder()
                        .model("gpt-3.5-turbo")
                        .messages(Collections.singletonList(new ChatMessage("user", prompt)))
                        .temperature(0.7)
                        .maxTokens(600)
                        .build();

                ChatCompletionResult result = service.createChatCompletion(request);
                String content = result.getChoices().get(0).getMessage().getContent();
                
                if (content.contains("\"subject\"") && content.contains("\"body\"")) {
                    String gptSubject = extractJsonString(content, "subject", null);
                    String gptBody = extractJsonString(content, "body", null);
                    if (gptSubject != null && gptBody != null) {
                        return AiOutreachResponseDto.builder()
                                .subject(gptSubject)
                                .body(gptBody)
                                .build();
                    }
                }
            } catch (Exception e) {
                // Fall back
            }
        }

        // Rule-based high-quality email templates
        return generateTemplateEmail(lead, type, tone, custom);
    }

    // --- Helper JSON Extraction (robust but simple) ---
    private int extractJsonInteger(String json, String key, int fallback) {
        try {
            int idx = json.indexOf("\"" + key + "\"");
            if (idx == -1) return fallback;
            int colonIdx = json.indexOf(":", idx);
            int commaIdx = json.indexOf(",", colonIdx);
            if (commaIdx == -1) commaIdx = json.indexOf("}", colonIdx);
            String val = json.substring(colonIdx + 1, commaIdx).trim();
            return Integer.parseInt(val.replaceAll("[^0-9]", ""));
        } catch (Exception e) {
            return fallback;
        }
    }

    private String extractJsonString(String json, String key, String fallback) {
        try {
            int idx = json.indexOf("\"" + key + "\"");
            if (idx == -1) return fallback;
            int colonIdx = json.indexOf(":", idx);
            int firstQuote = json.indexOf("\"", colonIdx);
            // find closing quote, handling escaped quotes
            int nextQuote = firstQuote + 1;
            while (nextQuote < json.length()) {
                if (json.charAt(nextQuote) == '\"' && json.charAt(nextQuote - 1) != '\\') {
                    break;
                }
                nextQuote++;
            }
            return json.substring(firstQuote + 1, nextQuote).replace("\\n", "\n").replace("\\\"", "\"");
        } catch (Exception e) {
            return fallback;
        }
    }

    private List<String> extractJsonStringList(String json, String key, List<String> fallback) {
        try {
            int idx = json.indexOf("\"" + key + "\"");
            if (idx == -1) return fallback;
            int startBracket = json.indexOf("[", idx);
            int endBracket = json.indexOf("]", startBracket);
            String arrayContent = json.substring(startBracket + 1, endBracket);
            
            List<String> list = new ArrayList<>();
            String[] items = arrayContent.split("\",");
            for (String item : items) {
                String clean = item.trim().replace("\"", "");
                if (!clean.isEmpty()) {
                    list.add(clean.replace("\\n", "\n").replace("\\\"", "\""));
                }
            }
            return list.isEmpty() ? fallback : list;
        } catch (Exception e) {
            return fallback;
        }
    }

    // --- Rule-Based Engines ---

    private int computeRulesBasedScore(Lead lead) {
        int score = 0;

        // Student strength (max 30)
        int strength = lead.getStudentStrength() != null ? lead.getStudentStrength() : 0;
        if (strength >= 30000) score += 30;
        else if (strength >= 10000) score += 25;
        else if (strength >= 5000) score += 18;
        else if (strength >= 2000) score += 12;
        else score += 5;

        // Institution Type (max 20)
        String type = lead.getInstitutionType() != null ? lead.getInstitutionType() : "";
        if (type.equals("University")) score += 20;
        else if (type.equals("Engineering College")) score += 18;
        else if (type.equals("Management Institute")) score += 16;
        else if (type.equals("Medical College")) score += 15;
        else if (type.equals("Polytechnic")) score += 10;
        else if (type.equals("Training Institute")) score += 8;
        else score += 5;

        // Lead Source (max 15)
        String source = lead.getLeadSource() != null ? lead.getLeadSource() : "";
        if (source.equals("Referral")) score += 15;
        else if (source.equals("Conference")) score += 13;
        else if (source.equals("Event")) score += 12;
        else if (source.equals("LinkedIn")) score += 11;
        else if (source.equals("Email Campaign")) score += 9;
        else if (source.equals("Website Inquiry")) score += 8;
        else if (source.equals("Social Media")) score += 7;
        else score += 5;

        // Program Interest (max 15)
        String program = lead.getProgramInterest() != null ? lead.getProgramInterest() : "";
        if (program.equals("AI & Machine Learning Training")) score += 15;
        else if (program.equals("Data Science")) score += 14;
        else if (program.equals("Full Stack Development")) score += 13;
        else if (program.equals("Cloud Computing")) score += 12;
        else if (program.equals("Cyber Security")) score += 12;
        else if (program.equals("Faculty Development Programs")) score += 11;
        else if (program.equals("Placement Preparation")) score += 10;
        else score += 8;

        // Lead Status (max 20)
        String status = lead.getLeadStatus() != null ? lead.getLeadStatus() : "";
        if (status.equals("Negotiation")) score += 19;
        else if (status.equals("Proposal Sent")) score += 16;
        else if (status.equals("Meeting Scheduled")) score += 12;
        else if (status.equals("Contacted")) score += 8;
        else if (status.equals("New Lead")) score += 5;
        else if (status.equals("Closed Won")) score += 20;
        else score += 2;

        return Math.min(100, Math.max(0, score));
    }

    private Map<String, Integer> computeBreakdown(Lead lead) {
        Map<String, Integer> bd = new LinkedHashMap<>();
        
        int strength = lead.getStudentStrength() != null ? lead.getStudentStrength() : 0;
        bd.put("studentStrength", strength >= 30000 ? 30 : strength >= 10000 ? 25 : strength >= 5000 ? 18 : strength >= 2000 ? 12 : 5);

        String type = lead.getInstitutionType() != null ? lead.getInstitutionType() : "";
        bd.put("institutionType", type.equals("University") ? 20 : type.equals("Engineering College") ? 18 : type.equals("Management Institute") ? 16 : 10);

        String source = lead.getLeadSource() != null ? lead.getLeadSource() : "";
        bd.put("leadSource", source.equals("Referral") ? 15 : source.equals("Conference") ? 13 : source.equals("Event") ? 12 : source.equals("LinkedIn") ? 11 : 8);

        String program = lead.getProgramInterest() != null ? lead.getProgramInterest() : "";
        bd.put("programInterest", program.contains("AI") ? 15 : program.contains("Data") ? 14 : program.contains("Full Stack") ? 13 : 10);

        String status = lead.getLeadStatus() != null ? lead.getLeadStatus() : "";
        bd.put("leadStatus", status.equals("Negotiation") ? 19 : status.equals("Proposal Sent") ? 16 : status.equals("Meeting Scheduled") ? 12 : 8);

        return bd;
    }

    private List<String> generateRulesBasedInsights(Lead lead, int score) {
        List<String> insights = new ArrayList<>();
        
        if (score >= 80) {
            insights.add("High-value target with massive enrollment. Budget capacity is estimated to be highly favorable.");
            insights.add("Engagement level is outstanding; key academic leaders are actively participating in reviews.");
            insights.add("Strong alignment between their curriculum needs and our " + lead.getProgramInterest() + " catalog.");
        } else if (score >= 55) {
            insights.add("Steady engagement observed. The department head is responsive but needs a commercial hook.");
            insights.add("Student strength of " + lead.getStudentStrength() + " offers mid-tier contract size potential.");
            insights.add("Lead source (" + lead.getLeadSource() + ") historically yields a 45% win rate in this region.");
        } else {
            insights.add("Early-stage contact. Budget allocation and decision authority have not been fully qualified.");
            insights.add("Low current activity. Recommend initiating value-led email sequences to warm up the placement cell.");
        }
        return insights;
    }

    private String generateRulesBasedNextAction(Lead lead, int score) {
        String status = lead.getLeadStatus() != null ? lead.getLeadStatus() : "";
        if (status.equals("New Lead") || status.equals("Contacted")) {
            return "Schedule a 15-minute introductory presentation focusing on " + lead.getProgramInterest() + " outcomes.";
        }
        if (status.equals("Meeting Scheduled")) {
            return "Draft a customized syllabus matching their board of studies requirements before the upcoming call.";
        }
        if (status.equals("Proposal Sent")) {
            return "Reach out with a follow-up email offering a live hands-on sandbox session for their faculty members.";
        }
        if (status.equals("Negotiation")) {
            return "Prepare a revised commercial proposal offering a 10% volume discount for batch sizes exceeding 300 students.";
        }
        return "Conduct standard post-sale onboarding or review outreach campaign strategy.";
    }

    private AiOutreachResponseDto generateTemplateEmail(Lead lead, String type, String tone, String custom) {
        String salutation = lead.getContactPerson() != null ? lead.getContactPerson() : "Dean / Placement Head";
        String inst = lead.getInstitutionName() != null ? lead.getInstitutionName() : "your institution";
        String prog = lead.getProgramInterest() != null ? lead.getProgramInterest() : "Advanced Professional Training";
        
        String subject = "";
        String body = "";

        if (type.contains("intro")) {
            subject = String.format("Industry-aligned %s Program for %s", prog, inst);
            body = String.format(
                "Dear %s,\n\n" +
                "I hope this email finds you well.\n\n" +
                "I have been following the academic progress and placement achievements at %s with great interest. " +
                "Given your focus on equipping students with modern job-ready skills, I am writing to introduce our specialized " +
                "hands-on bootcamps in %s.\n\n" +
                "Our training curricula are developed in partnership with leading global technology firms and have helped similar " +
                "colleges improve their core tech placement rates by up to 40%%.\n\n" +
                "Would you be open to a brief 10-minute introductory call next Tuesday at 11:00 AM to discuss a potential " +
                "partnership for your upcoming academic batch?\n\n" +
                "Best regards,\n\n" +
                "[Your Name]\nAcademiaCRM Sales Team",
                salutation, inst, prog
            );
        } else if (type.contains("follow")) {
            subject = String.format("Following up: Empowering %s students in %s", inst, prog);
            body = String.format(
                "Dear %s,\n\n" +
                "I wanted to follow up on my previous message regarding our industry-validated training programs in %s.\n\n" +
                "With engineering colleges finalizing their corporate training and internship calendars for the upcoming semester, " +
                "I wanted to share a brief curriculum outline that has proven highly effective for pre-placement batches.\n\n" +
                "Please let me know if you have 10 minutes to connect this week, or if I should coordinate with your department office " +
                "to find a suitable time.\n\n" +
                "Warm regards,\n\n" +
                "[Your Name]\nAcademiaCRM Sales Team",
                salutation, prog
            );
        } else if (type.contains("meet")) {
            subject = String.format("Meeting Confirmation: %s & AcademiaCRM Collaboration", inst);
            body = String.format(
                "Dear %s,\n\n" +
                "Thank you for taking the time to schedule a discussion with us regarding the %s implementation at %s.\n\n" +
                "Ahead of our meeting scheduled for next week, I have attached a brief overview of our training methodology, " +
                "student assessment portals, and case studies of successful university collaborations.\n\n" +
                "We look forward to aligning our specialized training with your institutional academic objectives.\n\n" +
                "Best regards,\n\n" +
                "[Your Name]\nAcademiaCRM Sales Team",
                salutation, prog, inst
            );
        } else { // proposal
            subject = String.format("Commercial Proposal: %s - %s", inst, prog);
            body = String.format(
                "Dear %s,\n\n" +
                "It was a pleasure speaking with you and your senior faculty members regarding the customized bootcamps for %s.\n\n" +
                "Based on our detailed discussion, we have drafted a comprehensive proposal that covers core technical curricula, " +
                "hands-on laboratory sandbox access, mock placement drives, and certification pathways.\n\n" +
                "I have outlined the batch sizes, commercial structures, and milestones in the formal proposal document. We are " +
                "excited about the opportunity to partner with %s and help build a premium talent pool.\n\n" +
                "I will follow up in a few days to answer any questions you or your financial committee might have.\n\n" +
                "Best regards,\n\n" +
                "[Your Name]\nAcademiaCRM Sales Team",
                salutation, prog, inst
            );
        }

        // Apply slight tone modifications if persuasive or formal
        if (tone.equals("persuasive")) {
            body = body.replace("Would you be open to", "I highly recommend scheduling");
            body += "\n\nPS: Our batches for the upcoming semester are filling fast due to limited faculty slots.";
        } else if (tone.equals("warm")) {
            body = "Greetings! " + body.substring(body.indexOf(",") + 1);
            body = body.replace("Best regards", "Warmest regards");
        }

        if (custom != null && !custom.trim().isEmpty()) {
            body += "\n\nNote (Custom Request Integration): " + custom;
        }

        return AiOutreachResponseDto.builder().subject(subject).body(body).build();
    }
}
