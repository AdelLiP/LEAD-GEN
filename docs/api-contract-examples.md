# API Contract Examples

## Search Listings

`GET /v1/listings/search?city=Madrid&beds=2&maxPrice=250000&verified=true`

```json
{
  "data": [
    {
      "id": "lst_123",
      "title": "2-bed apartment in Salamanca",
      "city": "Madrid",
      "priceAmount": 245000,
      "currencyCode": "EUR",
      "bedrooms": 2,
      "verificationStatus": "VERIFIED",
      "intentRankScore": 0.91
    }
  ],
  "meta": {
    "total": 128,
    "page": 1,
    "pageSize": 20
  }
}
```

## Create Lead

`POST /v1/leads`

```json
{
  "listingId": "lst_123",
  "budgetMin": 220000,
  "budgetMax": 260000,
  "timelineMonths": 3,
  "financingMode": "MORTGAGE",
  "consent": {
    "accepted": true,
    "policyVersion": "2026-01"
  }
}
```

## Lead Inbox Response

`GET /v1/agency/leads?stage=NEW&minScore=60`

```json
{
  "data": [
    {
      "leadId": "lead_1",
      "score": 82,
      "stage": "NEW",
      "isQualified": true,
      "scoreBreakdown": [
        { "reason": "PHONE_VERIFIED", "delta": 15 },
        { "reason": "MORTGAGE_CALCULATOR", "delta": 20 },
        { "reason": "SAVED_SEARCH", "delta": 25 }
      ],
      "buyer": {
        "id": "usr_1",
        "timelineMonths": 3
      }
    }
  ]
}
```

## Route Lead

`POST /v1/matching/route-lead`

```json
{
  "leadId": "lead_1",
  "result": {
    "assignedAgentId": "agent_77",
    "routeScore": 0.89,
    "factors": {
      "budgetFit": 0.95,
      "geoFit": 0.9,
      "specializationFit": 0.85,
      "historicalConversion": 0.84
    }
  }
}
```
