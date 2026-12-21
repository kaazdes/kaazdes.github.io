## Problem Definition
In the previous article I discussed the registration of ultrasonic images of a radiator with a reference template. I selected the centers of four holes in the mounting lugs, visible at Depth 1, as geometric landmarks.

The center coordinates are known from the reference template annotations. To determine the geometric transformation, it is necessary to locate the corresponding centers in the current scan and assess the reliability of each measurement.

The ultrasonic image of a mounting hole is formed under conditions of varying echo amplitude, nonuniform intensity in the surrounding regions, noise and possible partial loss of boundary information. An additional difficulty arises at the lower right hole. The mechanical gripper holding the radiator during inspection can obscure part of its contour.

An error in the coordinates of a control point directly affects the displacement field used for registration and can shift the measurement regions at several inspection depths simultaneously.

The localization algorithm I developed consists of two consecutive stages. In the first stage, the search in the vicinity of each reference center establishes a starting point for radial analysis. The objective is to place this point inside the presumed hole boundary with sufficient accuracy for subsequent refinement.

The second stage comprises radial intensity profile analysis, boundary point detection and the fitting of a circle of prescribed radius to the mutually consistent points. This procedure yields the coordinates of the geometric center with subpixel resolution.

Finally, each landmark is assessed individually to determine whether its coordinates can be used to calculate the geometric transformation. The diagram shows how the two initial localization methods feed into the common refinement and validation procedure.

![Localization and validation of mounting hole centers in ultrasonic images.](assets/localization/image14.png)
Figure 1. Localization and validation of mounting hole centers in ultrasonic images.

I designed and implemented all stages of the algorithm presented in this article, including the selection of the localization method, subpixel refinement, robust circle fitting and the criteria for accepting individual landmarks. I also prepared the experimental illustrations and diagnostic plots.

## Initial Center Estimation
The initial estimate is based on the intensity distribution within the hole and in the surrounding material. In the absence of a reflecting surface inside the hole, the recorded signal level is generally close to that of the background. The corresponding region of the image is therefore characterized by relatively low intensity and a high degree of uniformity.

![Depth 1 scan with the four mounting hole search regions transferred from the reference template.](assets/localization/image9.png)
Figure 2. Depth 1 scan with the four mounting hole search regions transferred from the reference template.

Starting from each annotated center, the algorithm evaluates integer displacements within ±10 pixels along both axes. The search therefore comprises up to 441 candidate positions per hole.

For each position (x, y), a circular mask of radius 8 pixels is applied. The mean intensity and variance within the mask are calculated as follows.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mi>N</mi></mrow></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>N</mi></mrow></munderover><msub><mi>I</mi><mi>i</mi></msub></mrow></math><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msup><mi>σ</mi><mn>2</mn></msup><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mi>N</mi></mrow></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>N</mi></mrow></munderover><mo stretchy="false">(</mo><msub><mi>I</mi><mi>i</mi></msub><mo>−</mo><mi>μ</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><msup><mo stretchy="false">)</mo><mn>2</mn></msup></mrow></math>

Here <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><msub><mi>I</mi><mi>i</mi></msub></mrow></math> denotes the intensity of an individual pixel and N is the number of pixels within the mask. I use a combined criterion to evaluate each candidate position.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>J</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>=</mo><mi>α</mi><mo>|</mo><mi>μ</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>−</mo><msub><mi>I</mi><mrow><mi>bg</mi></mrow></msub><mo>|</mo><mo>+</mo><msup><mi>βσ</mi><mn>2</mn></msup><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo></mrow></math>

The background intensity is estimated as the median intensity at predefined sampling locations in the scan. The empirical coefficients α = 0.1 and β = 0.9 weight the absolute deviation of the local mean from the background level and the local intensity variance, respectively.

The initial center estimate corresponds to the minimum of the objective function over the admissible search region Ω.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mo stretchy="false">(</mo><msub><mi>x</mi><mn>0</mn></msub><mo>,</mo><msub><mi>y</mi><mn>0</mn></msub><mo stretchy="false">)</mo><mo>=</mo><munder><mo>arg min</mo><mrow><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>∈</mo><mi>Ω</mi></mrow></munder><mi>J</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo></mrow></math>

![Initial estimates of the four mounting hole centers obtained from the local mean intensity and variance.](assets/localization/image15.png)
Figure 3. Initial estimates of the four mounting hole centers obtained from the local mean intensity and variance.

The search mask is smaller than the nominal hole radius of 11.5 pixels. Consequently, the mask can remain entirely inside the hole when its center is slightly displaced from the geometric center. As the mask moves farther into the surrounding material, it includes pixels with a higher reflected signal level. Both the mean intensity and the variance generally increase.

Within a sufficiently uniform hole, several adjacent mask positions may produce similar values of the objective function. The minimum therefore provides an initial approximation for subsequent geometric refinement.

## Failure of Intensity-Based Localization
Localization based on the intensity and uniformity of the hole interior assumes that a surrounding boundary limits the region of low ultrasonic signal. If this condition is violated, the minimum of the objective function may lie outside the actual hole.

Consider the lower right mounting hole, designated as hole 3 in Figure 3. Owing to the action of the mechanical gripper, the right side of the contour is absent from the scan. The interior of the hole merges with the surrounding background.

As the search mask moves to the right, an increasing fraction of its area covers uniform background. The mean intensity approaches the background level and the variance decreases. Both terms of the objective function favor further displacement toward the missing portion of the contour. In this example, the minimum occurs at the right boundary of the search interval.

![Two-dimensional maps of the objective function J(Δx, Δy) for the four mounting holes. Each row relates the selected center to the distribution of candidate scores.](assets/localization/image16.png)
Figure 4. Two-dimensional maps of the objective function J(Δx, Δy) for the four mounting holes. Each row relates the selected center to the distribution of candidate scores.

In some scans, the image of hole 3 deteriorates to the point where the features identifying the hole are barely distinguishable.

![Initial localization under severe degradation of the image features surrounding hole 3.](assets/localization/image17.png)
Figure 5. Initial localization under severe degradation of the image features surrounding hole 3.

The interior of the hole and the external background may have almost identical intensity statistics. Resolving this ambiguity requires additional information about the spatial arrangement of the remaining structural features in the vicinity of the hole.

## SSD-Based Template Matching
For the initial localization of hole 3, I use the sum of squared differences (SSD) between a reference image patch and the corresponding region of the current scan. The 50 × 40 pixel patch contains the mounting hole and part of the surrounding lug.

For each admissible displacement, the algorithm calculates the sum of the squared intensity differences between corresponding pixels.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>SSD</mi><mo stretchy="false">(</mo><mi>Δ</mi><mi>x</mi><mo>,</mo><mi>Δ</mi><mi>y</mi><mo stretchy="false">)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>y</mi><mo>=</mo><mn>0</mn></mrow><mrow><mi>H</mi><mo>−</mo><mn>1</mn></mrow></munderover><munderover><mo>∑</mo><mrow><mi>x</mi><mo>=</mo><mn>0</mn></mrow><mrow><mi>W</mi><mo>−</mo><mn>1</mn></mrow></munderover><mo stretchy="false">[</mo><mi>T</mi><mo stretchy="false">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy="false">)</mo><mo>−</mo><mi>I</mi><mo stretchy="false">(</mo><mi>x</mi><mo>+</mo><mi>Δ</mi><mi>x</mi><mo>,</mo><mi>y</mi><mo>+</mo><mi>Δ</mi><mi>y</mi><mo stretchy="false">)</mo><msup><mo stretchy="false">]</mo><mn>2</mn></msup></mrow></math>

The coordinates are relative to the original patch position. T denotes the reference patch, I the current scan, W and H the patch width and height, and Δx and Δy the trial displacements. The estimated displacement minimizes the SSD.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mo stretchy="false">(</mo><mi>Δ</mi><msup><mi>x</mi><mo>∗</mo></msup><mo>,</mo><mi>Δ</mi><msup><mi>y</mi><mo>∗</mo></msup><mo stretchy="false">)</mo><mo>=</mo><munder><mo>arg min</mo><mrow><mi>Δ</mi><mi>x</mi><mo>,</mo><mi>Δ</mi><mi>y</mi></mrow></munder><mi>SSD</mi><mo stretchy="false">(</mo><mi>Δ</mi><mi>x</mi><mo>,</mo><mi>Δ</mi><mi>y</mi><mo stretchy="false">)</mo></mrow></math>

The initial center coordinates in the current scan are then obtained from the reference coordinates.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>x</mi><mn>0</mn></msub><mo>=</mo><msub><mi>x</mi><mrow><mi>ref</mi></mrow></msub><mo>+</mo><mi>Δ</mi><msup><mi>x</mi><mo>∗</mo></msup><mo>,</mo><mspace width="1.5em"/><msub><mi>y</mi><mn>0</mn></msub><mo>=</mo><msub><mi>y</mi><mrow><mi>ref</mi></mrow></msub><mo>+</mo><mi>Δ</mi><msup><mi>y</mi><mo>∗</mo></msup></mrow></math>

This approach uses the spatial intensity distribution of the remaining structural features even when part of the hole boundary is missing.

![Initial localization of hole 3 by SSD template matching. The solid white rectangles identify the reference patch and the position of minimum SSD in the scan. The heatmap shows the objective function over the search region. The dashed rectangle indicates the search limits and the orange cross marks the estimated center.](assets/localization/image18.png)
Figure 6. Initial localization of hole 3 by SSD template matching. The solid white rectangles identify the reference patch and the position of minimum SSD in the scan. The heatmap shows the objective function over the search region. The dashed rectangle indicates the search limits and the orange cross marks the estimated center.

The initial localization stage now provides a starting position for each of the four holes. The minimum SSD characterizes the similarity of two image patches. A substantial change in intensity, a loss of ultrasonic signal or the disappearance of distinctive features can displace the minimum from the actual position of the hole. The estimate therefore requires geometric refinement and validation.

## Radial Intensity Profiles
The next stage determines the coordinates of individual boundary points from radial intensity profiles. The following example illustrates the procedure for hole 0.

Let (<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><msub><mi>c</mi><mi>x</mi></msub><mo>,</mo><msub><mi>c</mi><mi>y</mi></msub></mrow></math>) denote the initial estimate of the center. A Gaussian filter with a 5 × 5 pixel kernel reduces high-frequency noise before sampling. Rays originate at the estimated center at angular intervals of 5°. The coordinates along each ray are given by

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>x</mi><mo stretchy="false">(</mo><mi>r</mi><mo>,</mo><mi>θ</mi><mo stretchy="false">)</mo><mo>=</mo><msub><mi>c</mi><mi>x</mi></msub><mo>+</mo><mi>r</mi><mi>cos</mi><mi>θ</mi><mo>,</mo><mspace width="1.5em"/><mi>y</mi><mo stretchy="false">(</mo><mi>r</mi><mo>,</mo><mi>θ</mi><mo stretchy="false">)</mo><mo>=</mo><msub><mi>c</mi><mi>y</mi></msub><mo>+</mo><mi>r</mi><mi>sin</mi><mi>θ</mi></mrow></math>

where r is the distance from the initial point and θ is the direction of the ray. The radial search interval is determined by the nominal hole radius, the allowable error in the initial center estimate and an additional radial margin.

:Radial sampling parameters
|Parameter|Value|
|---|---|
|Nominal radius R|11.5 px|
|Allowance for initial center error|4 px|
|Additional radial margin|0.5 px|
|Sampling interval|7 to 16 px|
|Radial step Δr|0.25 px|
|Angular step|5°|
|Samples per ray|37|

For a fully observable contour, the analysis covers 72 directions. For hole 3, the angular sector is restricted to the interval from 95° to 265°, corresponding to the portion of the contour that remains visible. This gives 35 directions at the selected angular increment.

![Radial sampling directions for hole 0. The white cross marks the initial center. Dashed segments extend to the beginning of the sampling interval and solid segments indicate the portions of the rays used for intensity measurements.](assets/localization/image19.png)
Figure 7. Radial sampling directions for hole 0. The white cross marks the initial center. Dashed segments extend to the beginning of the sampling interval and solid segments indicate the portions of the rays used for intensity measurements.

The sampling coordinates are generally fractional. Bilinear interpolation gives the intensity at each position, producing a one-dimensional profile of 37 samples per ray.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>I</mi><mi>θ</mi></msub><mo stretchy="false">(</mo><mi>r</mi><mo stretchy="false">)</mo><mo>=</mo><mi>I</mi><mo stretchy="false">(</mo><msub><mi>c</mi><mi>x</mi></msub><mo>+</mo><mi>r</mi><mi>cos</mi><mi>θ</mi><mo>,</mo><msub><mi>c</mi><mi>y</mi></msub><mo>+</mo><mi>r</mi><mi>sin</mi><mi>θ</mi><mo stretchy="false">)</mo></mrow></math>

![Radial intensity profiles for selected directions and the corresponding stages of boundary localization.](assets/localization/image20.png)
Figure 8. Radial intensity profiles for selected directions and the corresponding stages of boundary localization.

The transition from the interior of the hole to the surrounding material is generally accompanied by an increase in the reflected ultrasonic signal. On the radial profile, this transition appears as a positive change in intensity.

## Subpixel Boundary Localization
For each radial profile, the algorithm calculates the differences between adjacent intensity samples and assigns each difference to the midpoint of the corresponding interval.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>g</mi><mi>i</mi></msub><mo>=</mo><msub><mi>I</mi><mi>θ</mi></msub><mo stretchy="false">(</mo><msub><mi>r</mi><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></msub><mo stretchy="false">)</mo><mo>−</mo><msub><mi>I</mi><mi>θ</mi></msub><mo stretchy="false">(</mo><msub><mi>r</mi><mi>i</mi></msub><mo stretchy="false">)</mo></mrow></math><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>ρ</mi><mi>i</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>r</mi><mi>i</mi></msub><mo>+</mo><msub><mi>r</mi><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></msub></mrow><mrow><mn>2</mn></mrow></mfrac></mrow></math>

Positive differences correspond to an increase in intensity in the outward radial direction. A profile may contain several local transitions due to noise, nonuniform echo amplitude and adjacent structural features. Selecting the largest intensity difference alone may therefore result in an incorrect boundary position.

I introduced a selection criterion that accounts for both the amplitude of the transition and its displacement from the nominal radius.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>S</mi><mi>i</mi></msub><mo>=</mo><msub><mi>g</mi><mi>i</mi></msub><mo>−</mo><mi>λ</mi><mo>|</mo><msub><mi>ρ</mi><mi>i</mi></msub><mo>−</mo><mi>R</mi><mo>|</mo></mrow></math>

Here R = 11.5 px is the nominal hole radius and λ = 1.2 is an empirical penalty coefficient. The index of the boundary candidate is determined by maximizing the score.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>k</mi><mo>=</mo><munder><mo>arg max</mo><mrow><mi>i</mi></mrow></munder><msub><mi>S</mi><mi>i</mi></msub></mrow></math>

The strength of the selected transition and the intensity range across the entire profile are checked separately. Profiles containing insufficient information are excluded from further processing.

### Subpixel Refinement of the Boundary Position

The position of the selected peak is refined using three adjacent values of the intensity difference profile. For a well-defined local maximum, parabolic interpolation gives the following correction in sampling intervals.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>δ</mi><mo>=</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac><mfrac><mrow><msub><mi>g</mi><mrow><mi>k</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>−</mo><msub><mi>g</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub></mrow><mrow><msub><mi>g</mi><mrow><mi>k</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>−</mo><mn>2</mn><msub><mi>g</mi><mi>k</mi></msub><mo>+</mo><msub><mi>g</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub></mrow></mfrac></mrow></math>

The refined radial coordinate is then

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msup><mi>r</mi><mo>∗</mo></msup><mo>=</mo><msub><mi>ρ</mi><mi>k</mi></msub><mo>+</mo><mi>δ</mi><mi>Δ</mi><mi>r</mi></mrow></math>

where Δr = 0.25 px. The correction is checked for validity. If the peak lies at an endpoint or the local curvature is unsuitable for interpolation, the discrete estimate is retained. A correction outside the admissible interval causes the candidate to be rejected.

The lower panels of Figure 8 distinguish the difference profile used for interpolation from the penalized score used for candidate selection. The refined radial positions are converted to Cartesian image coordinates.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>x</mi><mi>i</mi></msub><mo>=</mo><msub><mi>c</mi><mi>x</mi></msub><mo>+</mo><msubsup><mrow><mi>r</mi></mrow><mrow><mi>i</mi></mrow><mrow><mo>∗</mo></mrow></msubsup><mi>cos</mi><msub><mi>θ</mi><mi>i</mi></msub><mo>,</mo><mspace width="1.5em"/><msub><mi>y</mi><mi>i</mi></msub><mo>=</mo><msub><mi>c</mi><mi>y</mi></msub><mo>+</mo><msubsup><mrow><mi>r</mi></mrow><mrow><mi>i</mi></mrow><mrow><mo>∗</mo></mrow></msubsup><mi>sin</mi><msub><mi>θ</mi><mi>i</mi></msub></mrow></math>

Processing all eligible directions produces the set of M boundary points used to estimate the geometric center.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>P</mi><mo>=</mo><msubsup><mrow><mo>{</mo><mo stretchy="false">(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>,</mo><msub><mi>y</mi><mi>i</mi></msub><mo stretchy="false">)</mo><mo>}</mo></mrow><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>M</mi></mrow></msubsup></mrow></math>

![Spatial distribution of the detected boundary points. The left panel shows a subset of the sampling directions and the right panel shows the complete set of detected points.](assets/localization/image21.png)
Figure 9. Spatial distribution of the detected boundary points. The left panel shows a subset of the sampling directions and the right panel shows the complete set of detected points.

## Robust Circle Fitting with a Fixed Radius
The resulting set may contain erroneous measurements due to noise, local image nonuniformity or incorrect selection of an intensity transition along an individual ray. To reduce their influence, I developed a robust procedure based on the generation and verification of geometric hypotheses.

The nominal radius is known in advance. Fixing it at 11.5 pixels reduces the number of unknown parameters to the two center coordinates (a, b).

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mo stretchy="false">(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><mi>a</mi><msup><mo stretchy="false">)</mo><mn>2</mn></msup><mo>+</mo><mo stretchy="false">(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><mi>b</mi><msup><mo stretchy="false">)</mo><mn>2</mn></msup><mo>=</mo><msup><mi>R</mi><mn>2</mn></msup></mrow></math>

### Generation of Center Hypotheses

Two distinct boundary points are sufficient to generate candidate centers for a circle of known radius, provided that their separation does not exceed the diameter. Consider the points

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>P</mi><mn>1</mn></msub><mo>=</mo><mo stretchy="false">(</mo><msub><mi>x</mi><mn>1</mn></msub><mo>,</mo><msub><mi>y</mi><mn>1</mn></msub><mo stretchy="false">)</mo><mo>,</mo><mspace width="1.5em"/><msub><mi>P</mi><mn>2</mn></msub><mo>=</mo><mo stretchy="false">(</mo><msub><mi>x</mi><mn>2</mn></msub><mo>,</mo><msub><mi>y</mi><mn>2</mn></msub><mo stretchy="false">)</mo></mrow></math>

The chord length d and midpoint M are given by

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>d</mi><mo>=</mo><mo stretchy="false">‖</mo><msub><mi>P</mi><mn>2</mn></msub><mo>−</mo><msub><mi>P</mi><mn>1</mn></msub><mo stretchy="false">‖</mo><mo>,</mo><mspace width="1.5em"/><mi>M</mi><mo>=</mo><mfrac><mrow><msub><mi>P</mi><mn>1</mn></msub><mo>+</mo><msub><mi>P</mi><mn>2</mn></msub></mrow><mrow><mn>2</mn></mrow></mfrac></mrow></math>

The distance from the midpoint to either candidate center is

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>h</mi><mo>=</mo><msqrt><mrow><msup><mi>R</mi><mn>2</mn></msup><mo>−</mo><mfrac><mrow><msup><mi>d</mi><mn>2</mn></msup></mrow><mrow><mn>4</mn></mrow></mfrac></mrow></msqrt></mrow></math>

For 0 < d < 2R, two possible centers lie on the perpendicular bisector of the chord. The unit normal n determines their direction relative to the midpoint.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>C</mi><mrow><mn>1</mn><mo>,</mo><mn>2</mn></mrow></msub><mo>=</mo><mi>M</mi><mo>±</mo><mi>h</mi><mi>n</mi><mo>,</mo><mspace width="1.5em"/><mi>n</mi><mo>=</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mi>d</mi></mrow></mfrac><mo>(</mo><mtable><mtr><mtd><mrow><mo>−</mo><mo stretchy="false">(</mo><msub><mi>y</mi><mn>2</mn></msub><mo>−</mo><msub><mi>y</mi><mn>1</mn></msub><mo stretchy="false">)</mo></mrow></mtd></mtr><mtr><mtd><mrow><msub><mi>x</mi><mn>2</mn></msub><mo>−</mo><msub><mi>x</mi><mn>1</mn></msub></mrow></mtd></mtr></mtable><mo>)</mo></mrow></math>

![Geometric construction of the two candidate centers from a selected pair of boundary points.](assets/localization/image22.png)
Figure 10. Geometric construction of the two candidate centers from a selected pair of boundary points.

### Verification of Geometric Hypotheses

In my implementation, all admissible pairs of detected boundary points are examined. The procedure uses the consensus principle of RANSAC with deterministic enumeration of the point pairs. Candidate centers more than 4 pixels from the initial estimate are discarded.

For each remaining hypothesis, the radial residual of each boundary point is calculated as

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>e</mi><mi>i</mi></msub><mo>=</mo><mo>|</mo><msqrt><mrow><mo stretchy="false">(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><mi>a</mi><msup><mo stretchy="false">)</mo><mn>2</mn></msup><mo>+</mo><mo stretchy="false">(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><mi>b</mi><msup><mo stretchy="false">)</mo><mn>2</mn></msup></mrow></msqrt><mo>−</mo><mi>R</mi><mo>|</mo></mrow></math>

A point is classified as an inlier if it satisfies the condition

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>e</mi><mi>i</mi></msub><mo>≤</mo><mn>1.5</mn><mspace width="0.22em"/><mi>px</mi></mrow></math>

Each hypothesis is characterized by the number of inliers and the root mean square error of the fit.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>RMSE</mi><mo>=</mo><msqrt><mrow><mfrac><mrow><mn>1</mn></mrow><mrow><msub><mi>N</mi><mrow><mi>in</mi></mrow></msub></mrow></mfrac><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi>𝓘</mi></mrow></munder><msubsup><mrow><mi>e</mi></mrow><mrow><mi>i</mi></mrow><mrow><mn>2</mn></mrow></msubsup></mrow></msqrt></mrow></math>

Here <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>𝓘</mi></mrow></math> is the set of inlier indices and <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><msub><mi>N</mi><mrow><mi>in</mi></mrow></msub></mrow></math> is its cardinality. The circle with the largest number of inliers is selected. If two hypotheses have the same number of inliers, the one with the smaller RMSE is retained.

The center coordinates are subsequently refined using the inlier points, after which the inlier set is recalculated.

![Robust fitting of a fixed-radius circle to the detected boundary points and refinement of the center coordinates.](assets/localization/image23.png)
Figure 11. Robust fitting of a fixed-radius circle to the detected boundary points and refinement of the center coordinates.

The same procedure is applied to the remaining mounting holes, subject to the angular restrictions specified for each hole.

![Subpixel localization of all four mounting hole centers, including hole 3 with a partially visible contour.](assets/localization/image24.png)
Figure 12. Subpixel localization of all four mounting hole centers, including hole 3 with a partially visible contour.

## Landmark Integrity Assessment

### Motivation for Landmark Validation

Determining the center coordinates with subpixel resolution does not in itself establish that the estimated position corresponds to the actual geometric center of the mounting hole.

Under industrial inspection conditions, local intensity transitions can produce a geometrically consistent set of points even when the image contains insufficient information about the hole. For example, points distributed along a short arc may yield a small fitting error. Nevertheless, small errors in boundary localization can cause substantial displacement of the estimated center in a poorly constrained direction.

Similar situations arise in the presence of signal loss, extraneous contours or partial displacement of the search region beyond the usable portion of the image. Since the center coordinates determine the transformation of the entire scan, a single unreliable measurement can affect the positioning of several inspection regions.

I developed the Hole Integrity module to assess the quality of the input image, the results of the radial search and the consistency of the detected points with the geometric model of the hole.

### Local Image Quality Assessment

The first stage evaluates the information available in the vicinity of the presumed hole position. The assessment includes local intensity statistics, the fraction of the measurement region available for analysis and the strength of the transition between the interior and exterior of the hole.

:Local image quality metrics
|Metric|Purpose|
|---|---|
|Near-Black Pixel Fraction|Detection of regions with almost complete signal loss|
|Intensity Percentile Span|Estimation of the local intensity range|
|Local Standard Deviation|Assessment of local signal variability|
|Inner–Outer Contrast|Discrimination between the interior and exterior regions|
|Median Boundary Gradient|Assessment of the strength of detected transitions|
|Available ROI Fraction|Verification of the usable fraction of the analysis region|

To reduce the influence of isolated extreme values, the intensity range is also estimated from the difference between the 90th and 10th percentiles.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>D</mi><mi>I</mi></msub><mo>=</mo><msub><mi>P</mi><mrow><mn>90</mn></mrow></msub><mo stretchy="false">(</mo><mi>I</mi><mo stretchy="false">)</mo><mo>−</mo><msub><mi>P</mi><mrow><mn>10</mn></mrow></msub><mo stretchy="false">(</mo><mi>I</mi><mo stretchy="false">)</mo></mrow></math>

The combined assessment identifies regions in which the available signal may be insufficient for reliable geometric measurements.

### Radial Boundary Detection Reliability

The completeness of boundary detection is characterized by the ratio of the number of rays yielding an accepted boundary point to the number of directions available for analysis.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>K</mi><mrow><mi>ray</mi></mrow></msub><mo>=</mo><mfrac><mrow><msub><mi>N</mi><mrow><mi>successful</mi></mrow></msub></mrow><mrow><msub><mi>N</mi><mrow><mi>eligible</mi></mrow></msub></mrow></mfrac></mrow></math>

The calculation accounts for the image boundaries and the angular sector specified for each hole. Identical numbers of detected points can correspond to substantially different spatial distributions. For this reason, the maximum angular extent of a continuous sequence of missing boundary points is also calculated.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>Δ</mi><msub><mi>θ</mi><mrow><mi>max</mi></mrow></msub><mo>=</mo><msub><mi>N</mi><mrow><mi>missing</mi><mo>,</mo><mi>max</mi></mrow></msub><mi>Δ</mi><mi>θ</mi></mrow></math>

Here the longest sequence of unsuccessful directions is multiplied by the angular sampling increment. This measure distinguishes isolated omissions from the loss of a continuous portion of the contour.

### Geometric Consistency and Angular Coverage

After fitting the circle, the algorithm evaluates the proportion of detected boundary points consistent with the geometric model.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>K</mi><mrow><mi>inlier</mi></mrow></msub><mo>=</mo><mfrac><mrow><msub><mi>N</mi><mrow><mi>inlier</mi></mrow></msub></mrow><mrow><msub><mi>N</mi><mrow><mi>boundary</mi></mrow></msub></mrow></mfrac></mrow></math>

The assessment also includes the radial RMSE, the displacement of the refined center relative to the initial estimate and the angular coverage of the inliers.

Angular coverage is calculated from the largest angular interval between consecutive inlier directions, taking account of the cyclic nature of angular coordinates.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>Θ</mi><mrow><mi>coverage</mi></mrow></msub><mo>=</mo><mn>360</mn><mo>°</mo><mo>−</mo><mi>Δ</mi><msub><mi>θ</mi><mrow><mi>gap</mi><mo>,</mo><mi>max</mi></mrow></msub></mrow></math>

A more uniform angular distribution generally improves the stability of the center estimate in the presence of boundary localization errors. For holes with restricted visibility, the assessment takes account of the permitted angular sector.

### Landmark Classification

Each mounting hole is assigned one of three statuses on the basis of the combined measurements.

:Classification of geometric landmarks
|Status|Interpretation|Use in registration|
|---|---|---|
|VALID|Sufficient image information and a reliable center estimate|Accepted|
|UNCERTAIN|Insufficient or conflicting evidence|Excluded|
|INVALID|Strong evidence that the boundary cannot be identified reliably|Excluded|

The decision combines the characteristics of the original image, the completeness of boundary detection and the quality of the geometric fit. Only landmarks classified as VALID for which center refinement has succeeded are used to calculate the geometric transformation.

:Primary checks
|Parameter|Value in Hole Integrity|
|---|---|
|Minimum Local Contrast|****|
|Minimum Boundary Gradient|****|
|Minimum Available ROI Fraction|****%|
|Minimum Available Ray Fraction|****%|
|Minimum Successful Ray Ratio|****%|
|Large Missing Arc Fraction|****%|
|Minimum Inlier Ratio|****%|
|Minimum Coverage Fraction|****%|
|Maximum Circle Fitting RMSE|**** px|
|Maximum Center Shift|**** px|

:Additional checks
|Parameter|Value in Hole Integrity|
|---|---|
|Minimum Inliers|****|
|Minimum Inlier Ratio|****%|
|Minimum Angular Coverage|****°|
|Minimum Angular Coverage for Hole 3|****°|
|Maximum Radial Residual|**** px|
|Maximum Center Shift|**** px|

## Experimental Examples
To investigate the behavior of the algorithm under different ultrasonic inspection conditions, I selected four examples of mounting hole localization in Depth 1 images. They differ in boundary visibility, local contrast and the amount of information available about the geometry of the hole.

Each example illustrates initial localization, boundary point detection, robust circle fitting and the final assessment of landmark reliability.

Yellow markers indicate detected boundary points, red markers identify points excluded during the consistency check, the green circle represents the fitted model and the white cross marks the refined center. The right-hand panel gives the coordinates at successive stages of localization, the boundary detection and fitting metrics, and the final integrity status.

### Localization Under Full Boundary Visibility

Hole 0 has a fully observable contour and a pronounced intensity transition between the interior of the hole and the surrounding material. The initial search based on the local mean and variance produces a displacement of 5.00 pixels relative to the annotated reference center.

Subsequent analysis of the radial intensity profiles detects the boundary along all 72 directions. Every detected point satisfies the criterion for consistency with the circular model.

![Subpixel localization of the center of mounting hole 0 under full boundary visibility.](assets/localization/image25.png)
Figure 13. Subpixel localization of the center of mounting hole 0 under full boundary visibility.

The robust fit corrects the preliminary center position by 1.10 pixels. The radial RMSE is 0.50 pixels, with an inlier ratio of 100%. The angular coverage of 355° corresponds to the complete set of directions at an angular increment of 5°. There are no missing boundary points.

The measurements are distributed around the entire circumference and the boundary is clearly defined. The landmark is classified as VALID and its coordinates are accepted for registration.

### Localization Under Partial Boundary Visibility

Hole 3 illustrates the effect of partial loss of contour information due to the mechanical fixture. As shown in the analysis of intensity-based localization, the missing right side of the contour violates the assumption that the dark interior is enclosed by a visible boundary.

I therefore use SSD template matching to obtain the initial estimate. The displacement relative to the reference center is 4.47 pixels. The subsequent radial search is restricted to the surviving arc between 95° and 265°.

![Subpixel localization of hole 3 from a partially visible contour following initial SSD template matching.](assets/localization/image26.png)
Figure 14. Subpixel localization of hole 3 from a partially visible contour following initial SSD template matching.

The boundary was detected along 34 of the 35 specified directions, giving a successful ray ratio of 97.14%. Of the 34 detected points, 33 were consistent with the circle. One point was excluded during robust fitting, giving an inlier ratio of 97.06%.

Although a substantial portion of the full contour is absent, the inliers span 170°. The longest continuous gap within the analyzed sector is 5°.

Prior knowledge of the radius permits estimation of the center from the remaining arc. Subpixel refinement corrected the SSD estimate by 1.08 pixels. The radial RMSE was 0.48 pixels, and the landmark was classified as VALID.

This example illustrates the conditions under which a partial contour can support center localization. The remaining points must provide sufficient angular coverage and be consistent with the assumed geometric model.

### Localization Under Low-Contrast Conditions

Hole 2 illustrates localization under conditions of low local contrast between the interior of the mounting hole and the surrounding material. A substantial portion of the contour is barely distinguishable in the original ultrasonic image, making visual determination of the boundary and the geometric center difficult.

![Original ultrasonic image of hole 2 under low-contrast conditions.](assets/localization/image27.png)
Figure 15. Original ultrasonic image of hole 2 under low-contrast conditions.

![Detected boundary points and the result of robust circle fitting for the same region.](assets/localization/image28.png)
Figure 16. Detected boundary points and the result of robust circle fitting for the same region.

Small variations in the numerical pixel intensities may still provide sufficient information for boundary localization. To examine these variations, consider the radial intensity profiles along four selected directions at 0°, 30°, 60° and 90°.

![Radial intensity profiles for hole 2. The lower panels show the intensity differences, the boundary selection criterion and the refined radial positions.](assets/localization/image29.png)
Figure 17. Radial intensity profiles for hole 2. The lower panels show the intensity differences, the boundary selection criterion and the refined radial positions.

The intensities along these four directions range from 0 to 9 units. In comparable regions of mounting holes with clearly defined boundaries, peak intensities reach 40 units or more. The peak intensity in this example is therefore less than one quarter of that observed under favorable imaging conditions.

Despite the low signal amplitude, all four profiles exhibit an overall increase in intensity from the interior of the hole toward the surrounding material. The transition occurs in discrete steps over several pixels. Positive differences between adjacent samples do not exceed one intensity unit. Several local maxima have identical amplitudes, making the selection of a unique boundary position from the largest difference alone ambiguous.

Under these conditions, prior knowledge of the hole dimensions plays a significant role. The criterion introduced in the subpixel boundary localization section assigns a score to each intensity transition based on its amplitude and distance from the expected boundary.

@@<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><msub><mi>S</mi><mi>i</mi></msub><mo>=</mo><msub><mi>g</mi><mi>i</mi></msub><mo>−</mo><mi>λ</mi><mo>|</mo><msub><mi>ρ</mi><mi>i</mi></msub><mo>−</mo><mi>R</mi><mo>|</mo></mrow></math>

In the lower panels, solid lines represent differences between adjacent samples. Dashed lines show the selection score after applying the penalty for deviation from the nominal radius. The markers indicate the selected peaks and the refined radial positions. Among transitions of equal amplitude, the criterion favors the position most consistent with the expected geometry.

The set of boundary points obtained from all eligible directions is then used to fit a circle of prescribed radius.

![Subpixel localization of hole 2 under low local contrast and limited visual distinguishability of the boundary.](assets/localization/image30.png)
Figure 18. Subpixel localization of hole 2 under low local contrast and limited visual distinguishability of the boundary.

The boundary was detected along 64 of 72 directions, corresponding to 88.89% of the rays. Of these 64 points, 62 satisfied the geometric consistency criterion. Two points in the upper part of the image were excluded during fitting.

The inlier ratio was 96.88%, the angular coverage was 335° and the maximum continuous missing arc was 20°. The radial RMSE was 0.28 pixels, the lowest value among the successful examples. The correction to the preliminary center estimate was 0.08 pixels.

The combined use of local intensity changes, prior information about the hole dimensions and the spatial consistency of the detected points made it possible to localize a boundary that was difficult to distinguish visually. The landmark was classified as VALID.

### Localization Failure Under Signal Loss

A further scan of hole 3 illustrates substantial loss of the ultrasonic signal. In this case, information is missing even within the portion of the contour normally available for radial analysis.

Despite the limited information in the image, SSD template matching yields a minimum and a preliminary center estimate displaced by 4.24 pixels from the reference position. Subsequent analysis of the radial profiles reveals that the available measurements are insufficient to establish the center reliably.

![Rejection of the localization result for hole 3 due to an insufficient number of boundary points under signal loss.](assets/localization/image31.png)
Figure 19. Rejection of the localization result for hole 3 due to an insufficient number of boundary points under signal loss.

The boundary was detected along only 13 of the 35 specified directions. The successful ray ratio fell to 37.14%, and the maximum continuous missing arc reached 70°.

The number of detected boundary points fell below the minimum required by the radial refinement procedure. Processing therefore stopped before the generation and verification of center hypotheses. The diagnostic report recorded “Fit rejected: insufficient-boundary-points”.

No refined center coordinates or fitting metrics were obtained. The integrity assessment classified the landmark as INVALID.

A preliminary estimate obtained by template matching is therefore insufficient on its own to justify the use of a center as a control point. Excluding this measurement prevents it from affecting the displacement field. The next processing stage determines whether registration can proceed from the number and spatial arrangement of the remaining validated landmarks.

### Summary of Experimental Results

The table summarizes the principal localization characteristics under the four boundary observation conditions.

:Four examples from Depth 1
|Measurement|Full visibility|Partial visibility|Low contrast|Signal loss|
|---|---|---|---|---|
|Hole ID|0|3|2|3|
|Initial method|Mean / variance|SSD|Mean / variance|SSD|
|Coarse shift (px)|5.00|4.47|3.61|4.24|
|Refinement shift (px)|1.10|1.08|0.08|N/A|
|Rays analyzed|72|35|72|35|
|Boundary points|72|34|64|13|
|Successful rays (%)|100.00|97.14|88.89|37.14|
|Inliers|72|33|62|N/A|
|Outliers|0|1|2|N/A|
|Angular coverage (°)|355|170|335|N/A|
|Maximum missing arc (°)|0|5|20|70|
|Inliers (%)|100.00|97.06|96.88|N/A|
|Radial RMSE (px)|0.50|0.48|0.28|N/A|
|Status|VALID|VALID|VALID|INVALID|

N/A indicates that a quantity was not calculated because fitting was discontinued. The numbers of detected points and inliers were reconstructed from the reported percentages and the number of radial directions.

#### Effect of boundary visibility

With a fully visible contour, the boundary was detected along all specified directions. The results for hole 3 show that the center can also be estimated from a partial circumference. Prior knowledge of the radius, combined with sufficient angular distribution of the measurements, permits a geometric fit to the remaining arc.

#### Effect of local image contrast

In the low-contrast example, the reduction in the number of detected boundary points was not accompanied by a deterioration in the geometric consistency of the retained measurements. The boundary was detected along 88.89% of the directions, with an inlier ratio of 96.88% and a radial RMSE of 0.28 pixels. Localization depends both on the strength of individual intensity transitions and on the consistency of their spatial distribution with the expected geometry.

#### Effect of preliminary localization

In the successful examples, subpixel refinement displaced the preliminary center by 0.08 to 1.10 pixels. This range characterizes the agreement between the initial estimates and the positions derived from the detected boundary geometry.

#### Identification of unreliable localization results

The two cases involving hole 3 are of particular interest. The magnitudes of the displacements obtained by SSD were comparable, at 4.47 and 4.24 pixels. The subsequent radial analysis revealed substantially different levels of boundary information. The successful ray ratio decreased from 97.14% to 37.14%, while the longest missing arc increased from 5° to 70°.

In the first case, the available measurements supported a refined center estimate. In the second, refinement was discontinued and the landmark excluded. These results support the separation of preliminary localization, geometric refinement and landmark validation. The decision on the suitability of a landmark is independent of the product quality decision.

The examples illustrate individual operating conditions. Quantitative assessment of absolute accuracy, repeatability and the statistical reliability of landmark classification requires further investigation on a representative set of images.

## Engineering Results and Limitations
The algorithm provides automatic localization of mounting hole centers in ultrasonic images of a radiator, followed by an assessment of the reliability of the measured coordinates. Combining two preliminary localization methods accommodates variations in landmark visibility, including partial loss of the hole contour.

Radial intensity analysis and robust circle fitting provide subpixel coordinate resolution and limit the influence of individual incorrectly detected boundary points. Several factors restrict the applicability of the method.

#### Accuracy of the preliminary estimate

The radial search covers a finite interval relative to the initial center. A sufficiently large initial error can place part of the actual boundary outside this interval.

#### Fixed-radius assumption

The geometric model assumes that the observed boundary corresponds to a circle of prescribed radius. Changes in image scale, geometric distortion and the characteristics of ultrasonic image formation can introduce discrepancies between the nominal and observed hole geometry.

#### Limited contour visibility

As the angular extent of the visible arc decreases, the estimated center becomes more sensitive to errors in the positions of individual boundary points.

#### Input signal quality

Insufficient contrast, artifacts and loss of the reflected ultrasonic signal can affect both the initial localization and the subsequent determination of the boundary.

#### Coordinate resolution and measurement accuracy

Bilinear and parabolic interpolation permit the expression of coordinates in fractions of a pixel. The actual center localization error depends on the quality of the input data, the agreement between the geometric model and the observed hole shape, and the spatial distribution of the detected boundary points.

## Conclusions
The algorithm I developed combines statistical analysis of image intensity, reference patch matching, radial intensity profile analysis and robust geometric fitting.

Successive refinement provides a transition from a preliminary estimate of the hole position in the image to a geometric center determined with subpixel resolution. The integrity assessment allows unreliable measurements to be excluded before the geometric transformation is calculated.

The output of the localization procedure is a set of validated landmarks. Each landmark is described by its center coordinates, localization quality metrics and integrity status. The number and spatial arrangement of the accepted landmarks provide the basis for selecting the transformation model and registering the ultrasonic images of the radiator with the reference template.

## Related Technical Articles
The following articles address the preceding and subsequent stages of the inspection process.

[related:ultrasonic-inspection-5]
Maintaining Consistent ROI Placement Across Multiple Inspection Depths
The architecture of the registration system, the effect of inspection region positioning errors on measurement results and the application of a common transformation map to images acquired at different depths.

[related:ultrasonic-inspection-7]
Thin-Plate Splines, Affine and Rigid Transformations for Industrial Ultrasonic Inspection
The mathematical formulation of transformations from validated control points, adaptive model selection and continued operation under partial loss of geometric landmarks.

[related:ultrasonic-inspection-9]
Planned Research
Assessment of the suitability of ultrasonic images for automated defect evaluation, including the detection of signal loss, acquisition faults and regions containing insufficient information.
