## Industrial Inspection Context
At the end-of-line (EOL) inspection station, we use ultrasonic images taken at several depths through a radiator to detect defects. The sensor records signals for all depths in a single pass. The images of a given radiator therefore share the same spatial reference.

For each depth, we prepare a reference image, or template, and mark the regions of interest (ROIs) on it. Each ROI follows a particular feature of the radiator and defines the area over which we take a measurement.

## Why ROI Positioning Matters
In the wavy fin region, we use the ultrasonic signal to count sections of blocked channels and measure their length. We also measure the extent of voids. In the joint and sealing regions, we apply different criteria to detect incomplete bonding and signs of leakage. In each case, the measurement depends on how closely the ROI drawn on the template follows the corresponding feature in the current scan.

Narrow features are particularly sensitive to alignment errors. A single fin is about 7 to 8 pixels wide in the image. A lateral shift of 2 pixels moves the ROI by roughly a quarter of the fin width. At 4 pixels, the shift is about half the width. The measurement then includes part of the signal from the adjacent channel. This can change the measured length of a defect and, close to the acceptance threshold, the classification of the part.

[roi-demo]

## The Impact of Geometric Misalignment
On the production line, the position of the radiator relative to the sensor changes from one cycle to the next. Grippers hold the radiator as it enters the water. Each time they clamp the part, its position and orientation can vary slightly. The radiator can also oscillate or tilt relative to the sensor plane during scanning.

These changes are visible when we superimpose a scan on the template. The outlines of the mounting holes, for example, no longer coincide. The displacement measurements and the inspection results showed why we needed to align the scan before extracting the ROIs.

The task was to find a transformation from the coordinate system of the current scan to that of the template and apply it to all depth images from the same pass. We could then use the predefined ROIs to inspect the same physical areas on each radiator.

## Selecting Reliable Geometric Landmarks
We needed features that we could locate repeatedly under production conditions. Their geometry had to be reproducible, and their positions had to be measurable despite variations in brightness, contrast and noise.

I chose Base Side Gate 1 (BS Gate 1) to estimate the transformation. At this depth, the four holes in the radiator mounting lugs are usually easy to see. The design fixes their relative positions, and the lugs lie outside the areas inspected for defects at this gate. I used the centers of the four holes as landmarks.

The template annotations give us the coordinates of each hole center. We define a rectangular search region around each center and transfer both the rectangle and the marked center to the current scan. The size of the rectangle reflects the range of displacement we expect when the radiator is clamped.

Before alignment, the marked center rarely coincides with the actual center of the hole. It gives us a starting position. Instead of searching the full image, we now have four local searches. At each hole, the difference between the measured and reference coordinates gives the local displacement of the radiator relative to the template.

## Geometric Alignment Architecture
The algorithm first locates the mounting holes, checks the reliability of the measured centers and then uses the accepted landmarks to calculate a transformation for the entire image.

![Alignment workflow from the four search regions to the choice of transformation and the rescan decision](assets/boyd/alignment.png)
The number of reliable hole centers determines which transformation the system can estimate.

Within each search region, the algorithm obtains an initial estimate of the hole position. Starting from this point, it samples intensity profiles along radial lines. It then fits a circle of known radius to the detected boundary points to refine the center coordinates at subpixel resolution.

The lower right hole requires a separate procedure. The fixture can obscure part of its outline. For this hole, the algorithm starts by matching a patch from the template against the scan. It then refines the center using the visible arc.

Before calculating the transformation, the Hole Integrity Assessment checks the contrast at the boundary, how much of the contour is visible and how well the detected points fit the circle. Only centers that pass these checks enter the calculation.

With four confirmed landmarks, the algorithm uses a thin-plate spline (TPS). The correction needed at one mounting lug can differ in both magnitude and direction from the correction needed at another. The TPS uses the corresponding points on the scan and template to construct a continuous displacement field across the image.

Between landmarks, the spline interpolates the measured displacements by minimizing bending energy. This gives us a correction for the interior of the radiator, including the wavy fin region, where we have no landmarks.

To form the aligned image, we need to know where to read each pixel value. The sampling map takes each pixel position in the aligned image and gives the corresponding position in the original scan. When that position falls between pixels, the algorithm uses bilinear interpolation to calculate the intensity.

If fewer than four holes can be located reliably, the algorithm switches to a simpler transformation or stops the inspection if the available data are insufficient.

## Applying a Common Transformation Across Scan Depths
At each sensor position, the system records the ultrasonic signal in several time windows, or gates. Each gate corresponds to a different depth through the radiator. Because the system acquires these signals during the same pass, the displacement due to the position of the radiator is common to all five images.

We estimate the transformation once from BS Gate 1. After compensating for the offset of each channel, we apply the same sampling map to the three Base Side images (BS Gates 1, 2 and 3) and the two Connection Side images (CS Gates 1 and 2).

![A common transformation map for five scan depths followed by separate Base Side and Connection Side inspection masks](assets/boyd/depths.png)
All five images share a geometric correction. Each gate retains its own template and ROI masks.

Once the images are in their respective template coordinates, the system applies the masks for each depth. The detection algorithms and measurement criteria depend on the features visible at that depth. The resulting measurements contribute to the final decision on part quality.

Consider BS Gate 2. The mounting holes on BS Gate 1 determine the geometry. The original BS Gate 2 scan supplies the intensity values for the aligned image. The BS Gate 2 template defines the contours of the inspection regions.

This arrangement preserves the spatial relationship between images. We can inspect depths at which the holes are faint or absent without having to locate them again. It also reduces the work involved in fitting transformations and avoids discrepancies that could arise if we estimated a separate transformation for each gate.

## Engineering Results and Limitations
The inspection system now aligns the ultrasonic images automatically with their respective templates. Using the mounting holes lets us estimate the position of the radiator independently of the signal in the main defect inspection regions.

In one scan, the centers of the two upper holes were about 4 pixels to the left of their template positions. The lower holes were about 3 pixels to the right. A single translation could not correct both displacements.

Inspection can continue when some landmarks are missing. The number of confirmed centers determines which model the system can fit.

| Confirmed landmarks | Transformation | Operating mode |
| --- | --- | --- |
| 4 | Thin-plate spline (TPS) | Normal |
| 3 | Affine | DEGRADED |
| 2 | Rigid, with unit scale | DEGRADED |
| Fewer than 2 | No transformation | INVALID |

Three landmarks must be noncollinear. With two or three landmarks, inspection continues only if the transformation passes the geometric checks. The report warns the operator and records how many landmarks the system used. DEGRADED describes the conditions under which the images were aligned. The system reports the quality of the part separately.

If the data are insufficient or the transformation fails the geometric checks, the system stops defect evaluation and asks the operator to scan the part again.

> SCAN INVALID - RESCAN REQUIRED

Estimating the transformation from a single gate has a drawback. An error in the position of even one hole on BS Gate 1 can distort the displacement field locally and move the measurement regions at several depths at once. This is why the algorithm checks each center before using it to construct the map.

The mounting holes also lie near the perimeter of the radiator. In the interior, including the wavy fin region, we rely on interpolation. Close agreement at the four holes alone does not establish how accurately the ROIs are positioned inside the part.

Finally, the common map is valid only if the images remain spatially aligned with one another after the individual channel offsets have been compensated.

## Related Technical Articles
The next articles in this series cover the individual steps of the alignment algorithm and the checks required before defect evaluation.

[related:boyd-6]
From Intensity-Based Search to Robust Circle Fitting Under Partial Visibility
How to locate hole centers under uneven image brightness, low contrast, noise and partial visibility. The article will cover intensity statistics, sum of squared differences (SSD) matching, radial profiles, subpixel edge localization and robust fixed-radius circle fitting. It will also explain how the Hole Integrity Assessment determines whether a center is suitable for registration.

[related:boyd-7]
Thin-Plate Splines, Affine and Rigid Transformations for Industrial Ultrasonic Inspection
How to construct the displacement field and inverse sampling map, interpolate image intensities and select a model when landmarks are missing. The article will examine the geometric checks that allow inspection to continue in DEGRADED mode.

[related:boyd-9]
Planned Research
A scan can align correctly and still contain regions affected by signal loss, acquisition errors or artifacts. This planned study will examine how to detect these conditions and decide when to request a new scan.
