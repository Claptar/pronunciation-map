# Pronunciation map

An interactive vowel chart for British English (RP), with Russian vowels on top, for Russian speakers learning British pronunciation.

**Live page:** https://claptar.github.io/pronunciation-map/

## What it does

- **Vowel chart.** The 12 RP monophthongs and the 6 Russian stressed vowels on one chart. Arrows show which English vowels each Russian vowel has to split into, with notes on how to move from one to the other.
- **Sound for any point.** Click anywhere on the chart to hear the vowel at that spot; press and drag to glide between vowels. Vowels can play alone or inside an h_d word (heed, hid, head…).
- **Mouth view.** A side view of the mouth shows the tongue, jaw and lips for the current point. The chart is projected into the mouth as a purple area, with a dot at the highest point of the tongue.
- **Measured view.** A second chart plots the same vowels by their first two formants (F1 and F2), using published measurements. Rounded vowels show where they would land with spread lips.
- **Real words.** Example words can be played in a British text-to-speech voice, if the device has one.
- **Your own voice.** Press Start listening and say a vowel or a word: a live dot follows your voice on both charts and the mouth view, and each utterance becomes a numbered take with its spectrogram, its measured F1 and F2, and feedback against the vowel you picked as the target. You can also upload a recording (a voice message works); each word becomes a take. Audio is analysed in the browser and never uploaded.
- **Grading.** Each take with a target gets three checks: *Quality* (F1 and F2 against the measured target, and a bar showing whether it sits nearer the target or its minimal-pair partner, e.g. sheep/ship), *Length* (long vowels against short ones) and *Steadiness* (whether the vowel holds still or slides; the slide is drawn as an arrow). *Calibrate to my voice* scales the grading to your vocal tract using three Russian vowels.

## Sources

- RP formants: Hawkins, S. & Midgley, J. (2005). Formant frequencies of RP monophthongs in four age groups of speakers. *Journal of the International Phonetic Association* 35(2), 183–199. Values for the 20–25 male group, hVd words.
- Russian formants: Fant (1960) for и, а, о, у; Sorokin et al. (2009) for э after a hard consonant; Moscow State University phonetics notes for ы.
- Russian vowel qualities: Yanushevskaya, I. & Bunčić, D. (2015). Russian. *Journal of the International Phonetic Association* 45(2), 221–228.

Chart positions are approximate; real speakers vary. Schwa (ə) has no measured value here and is estimated.

## How the sound is made

`synth.js` is a small formant synthesizer in the style of Dennis Klatt's: a modelled vocal-fold pulse (with natural pitch drift and breathiness) passed through five resonators, run as a Web Audio `AudioWorklet`. Points between the measured vowels use a model fitted to the measurements above.

## How your voice is measured

The recording is downsampled to about 11 kHz and cut into 30 ms frames every 10 ms. Each frame gets an order-12 LPC fit; the formants are the angles of the LPC polynomial's roots. Back rounded vowels such as [u] can put F1 and F2 so close that this fit sees a single peak, so each frame also gets a second, order-8 fit at half the sample rate (0 to about 2.5 kHz), which separates them. F2 is decided once per take: if a second resonance below 1400 Hz (or, from the finer fit, below 1000 Hz) is present in at least 40% of the measured frames, the vowel is back and that resonance is F2; otherwise F2 is the first resonance above 1400 Hz. A take's value is the median over the middle 60% of its voiced frames. Its spot on the tongue-position chart comes from a thin-plate spline fitted through the reference vowels, from (log F2, 1.4 × log F1) to chart position: each reference's own formants land exactly on its symbol, and the map bends as little as possible in between, so a shift in formants moves the dot smoothly. The chart shows tongue position while lip rounding also lowers F2, so near the rounded vowels a lower F2 can read as "more like uː" rather than "further back", and a dot can move slightly sideways when its formants change. The formant chart has no such ambiguity.

**Calibration.** Formants scale with the length of the vocal tract, so a speaker's vowels can sit higher or lower than the reference speakers' without any difference in accent. Your Russian vowels are native, so their ratio to the Russian reference values is taken as your scale: one factor, the geometric mean of the F1 and F2 ratios over и, э, а, о and у (Nearey's log-mean normalisation). Every take is divided by it before it is placed on either chart and graded; the F1 and F2 shown in each take's row stay the raw measurements. The ± shown is the standard error of that mean; a large one usually means a mislabelled take. ы is left out because its reference value is an estimate.

**Grades.**
- *Quality* passes when F1 is within 12% and F2 within 10% of the target. Otherwise it is "close" if the nearest RP vowel is still the target, or "heard as" the nearest RP vowel. The bar places the take between the target and its minimal-pair partner by distance in (log F2, 1.4 × log F1).
- *Length* compares long (ː) and short targets among your takes: a long vowel should be at least 1.3 times your short ones, a short one at most 0.77 times your long ones. With no takes of the other kind, rough limits are used (long at least 220 ms, short at most 200 ms). æ and schwa are not length-graded.
- *Steadiness* measures F1 and F2 over 15 to 35% and 65 to 85% of the voiced part, and the distance between them in the same space. Up to 0.15 is steady, up to 0.28 a slight slide (0.05 more allowed for iː and uː, which often glide a little in RP).

These limits are this page's choices, set against synthetic test vowels and a few real recordings, not published norms. F3 is shown on the spectrogram but not graded: the RP reference data used here gives only F1 and F2.

## Running it locally

The page is two static files. Browsers only load an `AudioWorklet` over http(s), so serve the folder instead of opening the file directly:

```
python3 -m http.server
```

Then open http://localhost:8000.
