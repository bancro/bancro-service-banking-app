# Bancro Submit Idempotency — MVP12.13

This frontend hardening prevents one user action or an ambiguous transport retry from creating duplicate backend effects.

- Every JSON mutation (`POST`, `PUT`, `PATCH`, `DELETE`) receives an `Idempotency-Key` unless the caller supplied one.
- Identical mutations already in flight share the same HTTP observable, so double-click/double-handler submission produces one network command.
- After an ambiguous network/gateway failure (0/408/502/503/504), the next identical retry reuses the same key so Fineract can replay the original command rather than execute it twice.
- Successful or definitive failed requests clear the retry key, allowing a later legitimate identical transaction to receive a new key.
- Authentication and binary/multipart upload requests are deliberately excluded.
- Existing login source/design is unchanged.
