## Why positioning matters
Each inspection region follows a specific feature of the part. When the part shifts or rotates in its fixture, a narrow region can pick up signal from a neighboring channel. This can change the measured extent of a defect.

## Choosing landmarks
Mounting holes visible at one inspection depth provide common reference points. Their centers are localized and checked before they are used to estimate the transformation. A partially visible hole needs special handling.

## Applying the alignment across depths
The scan depths share the geometry of a single acquisition pass. After accounting for channel offsets, the system applies the same geometric correction to each depth and uses the inspection regions defined on that depth's template.