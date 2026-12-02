# CellGemma Cellular Simulation: Design Direction

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## Identity & Audience
- **Purpose:** Interactive cellular and immunotherapy mechanism simulator illustrating how CellGemma (Gemma 4 E4B, trained on 564M cellular states, Apache 2.0) screens 4 intervention types to upregulate surface GPNMB on resistant cancer cells so CAR-T cells can recognize and lyse them.
- **Visual Language:** Clinical laboratory notebook (default light mode `#F6F4EE` paper with `#FFFFFF` specimen cards and deep teal `#0F5C6E` focal accent) paired with a working fluorescence microscopy dark mode (`#0B1117` field with `#38BDF8` cyan marker).
- **Focal Point:** The interactive 2D cellular microenvironment stage where the user sees GPNMB proteins traffic from nucleus to membrane and watches CAR-T cells fail to bind or lock on and lyse the tumor cell.
- **Identity Motif:** Specimen-slide border framing (`1px solid`), tabular numeric telemetry, and state-paired color+text+shape indicators (never color alone).
- **Typography:** System Arabic UI sans-serif (`Tahoma`, `Segoe UI`, `Noto Sans Arabic`, `Arial`) for crisp RTL legibility, plus monospace strictly for gene/protein tokens (`GPNMB`, `PRF1`, `GZMB`) and tabular numeric readouts.

## Non-Negotiable Accuracy & Safety Rules
- Clearly distinguish real published context (564M cellular states, Gemma 4 E4B, 1M+ virtual simulations, UPenn collaboration, GPNMB, CAR-T, Apache 2.0) from live interactive simulation outputs.
- Clearly state in a persistent disclaimer that this is an educational proof-of-concept simulation of in-vitro biology, not clinical data or medical guidance.
