# Mobile uploads and photo picking

## Status — 2 December 2026

Built; the photo gallery was added later the same day and **has not been run on a phone yet**. Typecheck, lint and the mobile tests pass. **Not exercised:** the source sheet and each source on a phone, the camera permission prompt and its denied message, and picking from inside a sheet (the paper form, report a repair).

## Goal

Anywhere a person adds a photo or a paper, they choose where it comes from, as in the Infinity app, and the picker opens without a wait.

## How it works

- **Choose a source.** Tapping an add button opens the app's own bottom sheet: **Take a photo**, **Choose from your photos**, and for papers also **Choose a file** (PDF, JPEG or PNG, up to 10 MB). Swiping it down or tapping outside closes it with no change. On the web it goes straight to the library or file picker.
- **Where the sheets live.** React Native opens a modal from the screen's root, so a sheet created at the app root cannot appear on top of another open sheet (the paper form, report a repair). The prompt is therefore a hook, `useSourcePrompt`, and each screen or sheet that picks files renders its `sheet` inside its own tree. Pickers wait about a third of a second for the prompt to close before opening.
- **Where it applies.** Papers (tenant upload, landlord publish, new versions, repair receipts) offer all three. Repair and condition photos, property and unit photos, and the profile photo offer the camera and the photo library.
- **Our own photo gallery.** Choosing from your photos opens a full-screen gallery inside the app (`mobile/components/common/photo-gallery.tsx`) instead of Apple's picker. Apple's picker always lists the whole library and only restricts what the app can read, so a person who chose "Select Photos" still saw everything. The gallery lists only the photos the app may see: with limited access it shows just the ones the person allowed, and a **Manage** button reopens Apple's "select photos" dialog to change them. Tapping photos selects them in order with numbered badges up to the limit; a single-photo pick (profile photo, a paper) just needs one tap and **Choose a photo**. If photo access is refused, the screen says so and offers **Open Settings**. Files from the Files app need no permission and still use the system file picker; the camera still uses the system camera.
- **Resized before upload.** Every chosen or captured photo is turned into a JPEG, with its longest side limited to 1600 px (a HEIC photo from an iPhone becomes JPEG here, which the server requires). The profile photo is cropped to a centred square of 512 px. Uploads are therefore typically under 500 KB instead of several megabytes.
- **On the web** there is no photo library to list, so the browser's own picker is used.
- **Limits.** The picker stops at what still fits, as the server does: 5 photos on a condition report, 10 on a repair (counting those already on it) and 30 on a property. The attach field shows "· 2 of 5" and its button turns into "Limit of 5 reached" when full. Any file over 10 MB is dropped with a message naming it, instead of failing at upload.
- **Camera.** The first use asks for permission. If it was refused, an alert says to allow the camera in Settings. Camera photos are saved at 70% quality; library photos at 85%.
- **Profile photo is fast to open.** It no longer uses the built-in crop (`allowsEditing`), which makes iOS use the old picker that is slow to appear; the avatar is cropped to a circle on screen.
- **The profile photo waits for Save changes.** Choosing or taking a photo only previews it on the avatar (with "Discard new photo" under it). **Remove photo** is also held back, with "Keep current photo" to undo it. Nothing is sent until **Save changes**, which sends the name and phone, then the photo, then shows one "Profile updated" popup. If the photo fails to send, the error shows, the choice stays staged and the details already saved are not sent again.
- Permission wording is set in `mobile/app.json` (`cameraPermission`, `photosPermission`). It reaches the iPhone's settings after the next native build.

## Source locations

- `mobile/hooks/useSourcePrompt.tsx` (the source sheet and the gallery, handed to the pickers as a `Picker`), `mobile/components/common/photo-gallery.tsx`, `mobile/utils/file-helper.ts` (`pickPaper`, `pickPhotos` and the three sources)
- `mobile/app/(main)/edit-profile.tsx`, `mobile/hooks/useProfileForm.ts`, `mobile/app.json`

## Not done

- The gallery lists photos only (no videos) and has no album picker. It reads the library in pages as you scroll, which you do not see.
- The server still stores photos as sent; it does not resize them itself.
- Taking several photos in a row: each tap on the camera adds one photo.
