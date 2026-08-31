Background music for invitations
================================

tanpura.wav  - the default. A 24-second seamless tanpura drone, synthesised
               by scripts/gen-audio.mjs (Karplus-Strong plucked strings over a
               soft pad). Generated, not sampled, so there is no licence to
               worry about. Regenerate with:

                   node scripts/gen-audio.mjs

shehnai.mp3  - optional override. If you drop a file at this exact path, every
               invitation plays it instead: the browser takes the first source
               it can load, and this one is listed first.

Music never starts on page load. It begins only after the guest opens the
gate, and the floating music button mutes it at any time.

If neither file is present nothing breaks - the button simply stays off.
