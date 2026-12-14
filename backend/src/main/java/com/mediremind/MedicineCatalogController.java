package com.mediremind;

import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import com.fasterxml.jackson.databind.JsonNode;

/** Free public medicine-name catalogue powered by the US National Library of Medicine RxNorm API. */
@RestController
@RequestMapping("/api/catalog")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicineCatalogController {
    private final RestClient rxnorm = RestClient.builder()
        .baseUrl("https://rxnav.nlm.nih.gov/REST")
        .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
        .build();

    @GetMapping("/search")
    public Map<String, Object> search(@RequestParam("q") String query) {
        String term = query == null ? "" : query.trim();
        if (term.length() < 2 || term.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter at least 2 characters (maximum 100)");
        }
        try {
            JsonNode root = rxnorm.get()
                .uri(uri -> uri.path("/approximateTerm.json").queryParam("term", term).queryParam("maxEntries", 20).build())
                .retrieve().body(JsonNode.class);
            JsonNode candidates = root == null ? null : root.path("approximateGroup").path("candidate");
            List<Map<String, Object>> results = new ArrayList<>();
            if (candidates != null && candidates.isArray()) {
                for (JsonNode c : candidates) {
                    String rxcui = c.path("rxcui").asText("");
                    String name = c.path("name").asText("");
                    if (!rxcui.isBlank() && !name.isBlank()) {
                        results.add(Map.of(
                            "rxcui", rxcui,
                            "name", name,
                            "score", c.path("score").asText(""),
                            "source", "RxNorm"
                        ));
                    }
                }
            }
            return Map.of(
                "query", term,
                "source", "RxNorm – U.S. National Library of Medicine",
                "results", results,
                "notice", "Catalogue reference only. This does not show Indian brand availability, local prices, stock, prescription validity, or pharmacy ordering."
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Medicine catalogue is temporarily unavailable. Please try again.");
        }
    }

    @GetMapping("/{rxcui}")
    public Map<String, Object> details(@PathVariable String rxcui) {
        if (!rxcui.matches("\\d{1,12}")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid RxNorm identifier");
        try {
            JsonNode root = rxnorm.get().uri("/rxcui/{id}/allProperties.json?prop=names", rxcui)
                .retrieve().body(JsonNode.class);
            return Map.of("rxcui", rxcui, "data", root == null ? Map.of() : root,
                "source", "RxNorm – U.S. National Library of Medicine");
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not retrieve medicine details");
        }
    }
}
