# STEEL WILDLANDS V52.0 — Cosmetic Weather Only

- Weather effects (rain, fog, snow, sand, etc.) are now purely cosmetic. They no longer change vehicle movement speed, AI sight, map detection range or hazard-perception distances used for combat behavior.
- Rain, snow, fog and sand visual overlays remain for atmosphere only. Ambient weather audio also remains.
- Night still has its own visibility logic; this build changes weather only, per user request.
- Preserves V51 woodland density, gamepad support, fullscreen button, audio options and save compatibility.

Checks performed:
- JavaScript syntax check for all runtime files.
- Static verification that no gameplay code paths branch on rain/fog/sand for movement or combat logic; remaining weather checks are render/audio only.
- Save/load schema unchanged.
