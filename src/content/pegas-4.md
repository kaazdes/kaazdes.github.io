## Engineering problem
When a row crosses the camera origin, the identity of the nearest row changes. A model that predicts each line independently can briefly place a line between two rows.

## Proposed approach
Represent the rows as a family of lines with common heading and spacing. Estimate a reference row near the image boundary and use it to reconstruct neighboring rows.

## Experiments and validation
The comparison should separate errors in row identity from errors in geometry. Track both across consecutive frames as a row passes the camera origin.
