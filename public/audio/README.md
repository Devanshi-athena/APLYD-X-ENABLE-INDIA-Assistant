# Pre-generated speech audio

Natural Tamil and English audio that plays offline. Layout:

    public/audio/ta/<symbol-or-step-id>.mp3
    public/audio/en/<symbol-or-step-id>.mp3

Planned generation (one time, free): run AI4Bharat Indic Parler-TTS
(Apache-2.0, gated access on Hugging Face) on a free Google Colab GPU over the
phrases in src/modules/*/data, then save the MP3s here. Every file is
precached by the service worker, so it works with no network.

If a file is missing, the app uses the device's own voice. If the device has
no voice either, it shows the sentence in large text instead (MV-10).
