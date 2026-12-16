# Pronunciation map

An interactive vowel chart for British English (RP), with Russian vowels on top, for Russian speakers learning British pronunciation.

**Live page:** https://claptar.github.io/pronunciation-map/

## What it does

- **Vowel chart.** The 12 RP monophthongs and the 6 Russian stressed vowels on one chart. Arrows show which English vowels each Russian vowel has to split into, with notes on how to move from one to the other.
- **Sound for any point.** Click anywhere on the chart to hear the vowel at that spot; press and drag to glide between vowels. Vowels can play alone or inside an h_d word (heed, hid, head…).
- **Mouth view.** A side view of the mouth shows the tongue, jaw and lips for the current point. The chart is projected into the mouth as a purple area, with a dot at the highest point of the tongue.
- **Measured view.** A second chart plots the same vowels by their first two formants (F1 and F2), using published measurements. Rounded vowels show where they would land with spread lips.
- **Real words.** Example words can be played in a British text-to-speech voice, if the device has one.

## Sources

- RP formants: Hawkins, S. & Midgley, J. (2005). Formant frequencies of RP monophthongs in four age groups of speakers. *Journal of the International Phonetic Association* 35(2), 183–199. Values for the 20–25 male group, hVd words.
- Russian formants: Fant (1960) for и, а, о, у; Sorokin et al. (2009) for э after a hard consonant; Moscow State University phonetics notes for ы.
- Russian vowel qualities: Yanushevskaya, I. & Bunčić, D. (2015). Russian. *Journal of the International Phonetic Association* 45(2), 221–228.

Chart positions are approximate; real speakers vary. Schwa (ə) has no measured value here and is estimated.

## How the sound is made

`synth.js` is a small formant synthesizer in the style of Dennis Klatt's: a modelled vocal-fold pulse (with natural pitch drift and breathiness) passed through five resonators, run as a Web Audio `AudioWorklet`. Points between the measured vowels use a model fitted to the measurements above.

## Running it locally

The page is two static files. Browsers only load an `AudioWorklet` over http(s), so serve the folder instead of opening the file directly:

```
python3 -m http.server
```

Then open http://localhost:8000.
