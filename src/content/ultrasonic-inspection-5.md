## Industrial Inspection Context
At the end-of-line inspection station, a probe records ultrasonic signals from several depths in a radiator during a single pass. Each image shows a different set of features. The problem I had to solve was how to place the inspection regions on the same physical features every time a new part entered the fixture.

I designed the alignment algorithm and wrote all of its code in Python using OpenCV. The scans shown here are synthetic illustrations. Depth 1, Depth 2 and the other labels identify individual slices without specifying their physical depths.

![Ultrasonic images of the same radiator shown as a stack of depth slices](assets/ultrasonic-inspection/fig01.png)
Figure 1. Spatial correspondence between scans of the same radiator acquired at different depths through the part.

Each depth has a reference image, or template. A contour on the template defines a region of interest (ROI) around the feature to be measured.

## Why ROI Positioning Matters
In the wavy fin region, the inspection software uses the ultrasonic signal to count blocked sections of a channel, measure their length and estimate the extent of voids. In the bonding and sealing regions, it checks for incomplete bonds and signs of leakage. In both cases, the position of the ROI determines which signals enter the measurement.

A single fin spans only 7 to 8 pixels. If the ROI shifts sideways by 2 pixels, it moves by about a quarter of the fin width. At 4 pixels, it moves by roughly half. Part of the signal now comes from the adjacent channel. If the measured length of a blockage is close to the acceptance threshold, that shift can change the decision on the part.

[roi-demo]

Figures 2 to 6 show how the inspection regions change with depth. Each pair shows the scan above and the corresponding template contours below.

![A shaded central region with narrow strips along its edges and four circular markers](assets/ultrasonic-inspection/fig02.png)
Figure 2. Depth 1 scan with the corresponding template ROIs.

![A rectangular region outlined in green, with four colored markers](assets/ultrasonic-inspection/fig03.png)
Figure 3. Depth 2 scan with the corresponding template ROIs.

![A mask following the wider end of the part](assets/ultrasonic-inspection/fig04.png)
Figure 4. Depth 3 scan with the corresponding template ROIs.

![A central rectangular mask and a curved outline at one end](assets/ultrasonic-inspection/fig05.png)
Figure 5. Depth 4 scan with the corresponding template ROIs.

![A rectangular region with the top and bottom edges highlighted](assets/ultrasonic-inspection/fig06.png)
Figure 6. Depth 5 scan with the corresponding template ROIs.

## The Impact of Geometric Misalignment
The grippers can hold successive radiators at slightly different positions and angles as they lower them into the water. A part can also oscillate or tilt relative to the probe during a scan. Even a small change in position is visible at the edge of a mounting hole (Figure 7).

![Offset between the mounting hole centers on the template and the current scan](assets/ultrasonic-inspection/fig08.png)
Figure 7. Enlarged view of a mounting hole showing the displacement between the template and the current scan.

When I compared the displacements with the defect measurements, I found that applying the template coordinates directly to each new scan gave inconsistent results.

I decided to keep the ROI contours fixed on their templates and resample the scans in template coordinates. Since the probe acquires all slices in one pass, I could use the same geometric transformation across depths.

## Selecting Reliable Geometric Landmarks
I needed features that I could locate on successive scans despite changes in brightness, contrast and noise. I also wanted the position estimate to remain stable when a defect changed the signal inside an inspection region.

The four holes in the mounting lugs met both requirements. Their relative positions are fixed by the design, and their centers are usually easy to locate at Depth 1. I chose this slice as the reference because the lugs also lie outside its defect inspection regions.

On the template, I marked each center and drew a rectangular search window around it. I sized the windows to accommodate the range of motion I expected as the grippers closed.

The algorithm transfers each window to the current scan. The marked center gives the search its starting position (Figure 8).

![Four rectangular search regions with crosshairs at the template center coordinates on the current Depth 1 scan](assets/ultrasonic-inspection/fig09.png)
Figure 8. Search regions and initial positions of the mounting hole centers on the current Depth 1 scan. The annotations were transferred from the template before alignment.

This leaves four local searches. At each lug, subtracting the template coordinates from the measured center coordinates gives the local displacement.

## Geometric Alignment Architecture
I split the calculation into two decisions. First, which hole centers can I trust? Then, which transformation can I fit to those centers? Figure 9 shows how the answers determine whether inspection can proceed.

![Flowchart of hole localization, center refinement, integrity assessment, model selection and geometric checks](assets/ultrasonic-inspection/fig10.png)
Figure 9. Architecture of the ultrasonic scan alignment algorithm. The choice of transformation model depends on the number of reliably localized landmarks.

For three of the holes, I use local intensity and variance to estimate the center. From that position the algorithm samples intensity along radial lines, locates the edge on each usable profile and fits a circle of known radius to the boundary points. The fitted center gives a position with subpixel resolution.

The lower right hole required a different starting estimate. The fixture can hide part of its outline, so I included the area around the hole in a template patch. The algorithm moves that patch across the search window and selects the position with the smallest sum of squared intensity differences (SSD). It then refines the center from the visible arc.

A circle fit can return a center even when very little of the edge is visible. I added a check called Hole Integrity Assessment to decide whether to use that center. It evaluates edge contrast, the fraction of the contour visible in the scan and how closely the detected points fit the circle.

With four reliable centers, I use a thin-plate spline (TPS). The correction at one lug can differ in both magnitude and direction from the correction at another.

The four pairs of coordinates constrain the displacement field at the mounting holes. The spline interpolates between them by minimizing bending energy. This gives a correction inside the fin region, where I have no landmarks.

Figure 10 shows the direction of the calculation. For each pixel on the regular output grid, the sampling map gives a position in the original scan.

![Regular blue grid on the aligned image above a green sampling grid on the source scan](assets/ultrasonic-inspection/fig11.png)
Figure 10. TPS sampling map. The upper panel shows a regular grid in the coordinate system of the aligned image. The lower panel shows the corresponding sampling grid on the original scan.

That position often falls between pixels. I use bilinear interpolation to calculate the intensity from the four surrounding pixels in the source image.

If fewer than four centers pass the checks, the algorithm tries a simpler model. The table below lists the model and operating mode for each landmark count.

## Applying a Common Transformation Across Scan Depths
At each probe position, the system records echoes in several time windows. Each window corresponds to a different region through the thickness of the part. A shift in the position of the radiator affects all the slices acquired during that pass.

I calculate the sampling map once from the hole centers at Depth 1. Before resampling each image, the algorithm accounts for the offset of its acquisition channel. Each depth retains its own template and ROI masks.

![Landmarks at Depth 1 define a shared map. Aligned scans and individual ROI masks feed the defect measurements.](assets/ultrasonic-inspection/fig12.png)
Figure 11. Application of a common geometric transformation to spatially registered ultrasonic images acquired at different depths.

Figure 11 separates the information shared across depths from the measurements made on each slice. The map determines where to sample. The mask determines which pixels enter a particular measurement.

The inspection software applies the defect detection method and acceptance criteria for each region. The measurements from the individual depths contribute to the final decision on part quality.

For example, the hole centers at Depth 1 determine the sampling positions for Depth 2. The intensity at each position comes from the original Depth 2 scan. The outlines in Figure 12 come from the Depth 2 template.

![Depth 2 scan above the aligned image with the inspection contours overlaid](assets/ultrasonic-inspection/fig13.png)
Figure 12. Depth 2 after geometric alignment using the landmarks from Depth 1. The contours of the inspection regions come from the Depth 2 template.

This approach also works at depths where a mounting hole is barely visible or absent. It saves the cost of repeating the landmark search and avoids the relative shifts that can arise when each slice is registered independently.

## Engineering Results and Limitations
In one scan I examined, the upper hole centers lay about 4 pixels to the left of their template positions. The lower centers lay about 3 pixels to the right. Moving the whole image to correct the upper pair would have increased the error at the lower pair.

This example ruled out a single translation for that scan. I chose TPS for the four-point case to allow for local differences in displacement.

I also wanted the inspection to continue when a hole was obscured, provided the remaining centers supported a valid transformation. I implemented the following selection rules.

| Confirmed landmarks | Geometric transformation | Operating mode |
| --- | --- | --- |
| 4 | Thin-plate spline (TPS) | Normal |
| 3 | Affine transformation | DEGRADED |
| 2 | Rigid transformation with unit scale | DEGRADED |
| Fewer than 2 | No transformation | INVALID |

An affine fit requires three noncollinear points. With two centers, the rigid fit allows rotation and translation while keeping scale fixed. In either case, the transformation must pass the geometric checks before inspection can continue.

I report the number of centers used and flag the alignment as DEGRADED. That warning describes the registration step. The part still receives a separate quality assessment based on the defect measurements.

If fewer than two centers are usable, or if the transformation fails the geometric checks, the software stops defect evaluation and requests another scan.

> SCAN INVALID. RESCAN REQUIRED.

The shared map has a drawback. A single misplaced center at Depth 1 can distort the map locally and shift the measurement regions on several slices at once. This is why I check each center before fitting the transformation.

The holes also lie near the perimeter. Even if all four centers match their template positions exactly after alignment, the correction at a fin near the middle of the radiator is still an interpolation. The error at the holes alone cannot tell me how accurately the ROI follows that fin.

Finally, a common map is valid only if the images remain spatially registered after compensation for the individual channel offsets.

## Related Technical Articles
The following articles cover the parts of the implementation that need a closer look, from fitting a circle to a partial edge to deciding when a scan has to be repeated.

[related:ultrasonic-inspection-6]
From Intensity-Based Search to Robust Circle Fitting Under Partial Visibility
How much of a hole boundary needs to be visible before its center is useful for alignment? I compare the initial estimates from intensity statistics and SSD matching, then describe radial edge localization and robust circle fitting at a fixed radius.
The final step is the Hole Integrity Assessment, including the criteria I use to reject unreliable centers.

[related:ultrasonic-inspection-7]
Thin-Plate Splines, Affine and Rigid Transformations for Industrial Ultrasonic Inspection
I describe how I construct the inverse sampling map and interpolate source intensities. I also explain how the model changes when landmarks are missing and which geometric checks allow inspection to continue in DEGRADED mode.

[related:ultrasonic-inspection-9]
Planned Research
A scan can align correctly and still contain regions where the ultrasonic signal has dropped out. I plan to examine how to detect acquisition faults and artifacts, assess the affected regions and decide when to request a new scan.
