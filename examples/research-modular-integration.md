# MCP Playwright Integration with research-modular

## Overview

This example shows how MCP Playwright enables **live competitor analysis** in research-modular by scraping and analyzing competitor websites in real-time.

## Setup

1. Install MCP Playwright Server:
```bash
claude mcp add playwright -- npx -y github:Jens0110/mcp-playwright-server
```

2. Restart Claude Code

3. Use `/research-modular` with browser integration enabled

## Example: Form-Builder Competitor Analysis

### Scenario
Analyze **Fillout**, **Typeform**, and **JotForm** pricing pages + features to build a competitive Feature-Matrix.

### Workflow

**Step 1: Navigate & Screenshot**
```
/research-modular

Objective: Competitive Analysis
Module: Feature-Matrix + Review-Synthese
Competitors: Fillout, Typeform, JotForm

Agent Actions:
├─ Navigate to fillout.com/pricing
├─ Screenshot (full page)
├─ Scrape pricing table
├─ Extract feature list
│
├─ Navigate to typeform.com/pricing
├─ Screenshot
├─ Scrape features
│
└─ Navigate to jotform.com/pricing
   └─ Scrape & compare

Output: Structured competitor data for Feature-Matrix
```

**Step 2: Price Comparison**
```javascript
// MCP Playwright scrapes pricing from each competitor
playwright_scrape({
  session_id: "fillout",
  extract_text: true,
  format: "json"
})

→ Returns:
{
  "url": "fillout.com/pricing",
  "data": {
    "text": [
      "Free - $0/mo",
      "Pro - $49/mo",
      "Business - $199/mo",
      "Enterprise - Custom"
    ],
    "forms": [...]
  }
}

// Repeat for each competitor → compare prices
```

**Step 3: Feature Extraction**
```javascript
// Extract feature comparison tables
playwright_scrape({
  session_id: "fillout",
  selector: ".pricing-comparison-table",
  extract_text: true,
  format: "markdown"
})

→ Returns markdown table:
| Feature | Free | Pro | Business |
|---------|------|------|----------|
| Forms | 3 | Unlimited | Unlimited |
| Submissions | Limited | 1000 | Unlimited |
| Custom Domain | ✗ | ✓ | ✓ |
```

**Step 4: Add to research-modular Output**
```
Feature-Matrix (generated from live data):
┌────────────────┬──────────┬──────────┬──────────┐
│ Feature        │ Fillout  │ Typeform │ JotForm  │
├────────────────┼──────────┼──────────┼──────────┤
│ Unlimited Forms│ Full     │ Full     │ Full     │
│ Custom Domain  │ Partial  │ Full     │ Full     │
│ Webhooks       │ Full     │ Full     │ Full     │
│ Conditional    │ Full     │ Partial  │ Full     │
│ Logic          │          │          │          │
└────────────────┴──────────┴──────────┴──────────┘

Source: Live scraped from websites (playwright)
```

## Advanced: Multi-Session Analysis

### Parallel competitor analysis (all at once)
```javascript
// Session 1: Analyze Fillout
playwright_navigate({ url: "fillout.com", session_id: "fillout" })
playwright_scrape({ session_id: "fillout" })

// Session 2: Analyze Typeform (while Fillout loads)
playwright_navigate({ url: "typeform.com", session_id: "typeform" })
playwright_scrape({ session_id: "typeform" })

// Session 3: Analyze JotForm (parallel!)
playwright_navigate({ url: "jotform.com", session_id: "jotform" })
playwright_scrape({ session_id: "jotform" })

// Results: 3x faster analysis
```

## Use Cases

### 1. Pricing Monitoring
```
/research-modular
Goal: Ongoing Tracking

Playwright automatically:
1. Navigate to competitor pricing pages
2. Screenshot price tables
3. Compare with last month's data
4. Alert if changes detected

→ Output: "Fillout increased Pro plan from $49 to $69/mo"
```

### 2. Feature Comparison Deep-Dive
```
/research-modular
Module: Feature-Matrix (Deep)

Playwright:
1. Navigate to feature documentation
2. Extract detailed feature descriptions
3. Compare capabilities side-by-side
4. Identify gaps

→ Output: Detailed Feature-Matrix with USP
```

### 3. Customer Review Collection
```
/research-modular
Module: Review-Synthese

Playwright + Reddit/YouTube:
1. Scrape form submission examples
2. Navigate to review pages
3. Extract testimonials
4. Analyze sentiment

→ Output: Review patterns grouped by experience level
```

### 4. PDF Export for Stakeholders
```
/research-modular
Output: Battlecard Export

Playwright:
1. Generate complete competitive analysis
2. Format as single-page PDF
3. Include screenshots, data, recommendations

→ Output: Single PDF battlecard for sales team
```

## Performance Tips

### Large-Scale Analysis
```javascript
// Bad: Sequential (slow)
playwright_navigate({ url: "competitor1.com", session_id: "1" })
playwright_scrape({ session_id: "1" })  // Wait...
playwright_navigate({ url: "competitor2.com", session_id: "2" })
playwright_scrape({ session_id: "2" })  // Wait...
// Time: ~10 seconds

// Good: Parallel sessions (fast!)
// Start navigation on all competitors
Promise.all([
  playwright_navigate({ url: "competitor1.com", session_id: "1" }),
  playwright_navigate({ url: "competitor2.com", session_id: "2" }),
  playwright_navigate({ url: "competitor3.com", session_id: "3" })
])
// Then scrape in parallel
// Time: ~3-5 seconds
```

### Selective Scraping
```javascript
// Scrape only what you need
playwright_scrape({
  session_id: "fillout",
  extract_text: true,      // ✅ Need
  extract_links: false,    // ❌ Don't need
  extract_images: false,   // ❌ Don't need
  extract_forms: true      // ✅ Need
})
// Faster than full scrape
```

## Troubleshooting

### "Screenshot looks different"
- Playwright uses headless Chromium
- Desktop site rendering is consistent
- Mobile rendering: Use responsive sizes

### "Form submission fails"
- Check if form requires JavaScript
- Add wait time before submit
- Verify CSS selectors are correct

### "Timeout on slow websites"
- Increase `timeout` parameter (milliseconds)
- Use `waitUntil: "domcontentloaded"` (faster)
- Check if website blocks automated access

## Next Steps

1. Test with `/research-modular` and your competitors
2. Add more competitors to analysis
3. Set up scheduled competitive tracking
4. Export results to PDF for team
5. Integrate with PRD-generation workflow

---

**Happy competing! 🎯**
