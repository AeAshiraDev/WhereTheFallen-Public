<?php
// STUN-only checkout. Keep relay credentials outside this repository.
function wg_turn_config(): ?array { return null; }
function wg_turn_issue(array $cfg, string $member, int $now): array { return []; }
