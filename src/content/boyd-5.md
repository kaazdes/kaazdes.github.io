## Engineering problem
Inspection regions are defined in template coordinates. A displacement between the scan and template can put the same physical feature in two different evaluation regions.

## Conventional approaches and limitations
A landmark near the scan boundary may be only partly visible. Treating its position as equally reliable as a complete feature can bias the entire transformation.

## Proposed approach
This preview considers local template matching, geometric consistency between landmarks and checks on the residual error before defect evaluation.
