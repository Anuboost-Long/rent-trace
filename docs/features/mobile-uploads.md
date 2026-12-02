# Mobile uploads and photo picking

## Status — 2 December 2026

Built. Typecheck, lint and the mobile tests pass. **Not exercised:** the action sheet and each source on a phone, the camera permission prompt and its denied message, and picking from inside a sheet (the paper form, report a repair).

## Goal

Anywhere a person adds a photo or a paper, they choose where it comes from, as in the Infinity app, and the picker opens without a wait.

## How it works

- **Choose a source.** Tapping an add button opens the phone's own action sheet: **Take a photo**, **Choose from your photos**, and for papers also **Choose a file** (PDF, JPEG or PNG, up to 10 MB). Cancel closes it. On Android it is a three-button dialog; on the web it goes straight to the library or file picker. It is the native sheet, not an app sheet, so it opens at once and also works over a sheet that is already open.
- **Where it applies.** Papers (tenant upload, landlord publish, new versions, repair receipts) offer all three. Repair and condition photos, property and unit photos, and the profile photo offer the camera and the photo library.
- **Camera.** The first use asks for permission. If it was refused, an alert says to allow the camera in Settings. Camera photos are saved at 70% quality; library photos at 85%.
- **Profile photo is fast to open.** It no longer uses the built-in crop (`allowsEditing`), which makes iOS use the old picker that is slow to appear; the avatar is cropped to a circle on screen.
- **The profile photo waits for Save changes.** Choosing or taking a photo only previews it on the avatar (with "Discard new photo" under it). **Remove photo** is also held back, with "Keep current photo" to undo it. Nothing is sent until **Save changes**, which sends the name and phone, then the photo, then shows one "Profile updated" popup. If the photo fails to send, the error shows, the choice stays staged and the details already saved are not sent again.
- Permission wording is set in `mobile/app.json` (`cameraPermission`, `photosPermission`). It reaches the iPhone's settings after the next native build.

## Source locations

- `mobile/utils/file-helper.ts` (`pickPaper`, `pickPhotos`, the action sheet and the three sources)
- `mobile/app/(main)/edit-profile.tsx`, `mobile/hooks/useProfileForm.ts`, `mobile/app.json`

## Not done

- Photos are uploaded at the size the phone gives them. Resizing before upload (about 512 px for a profile photo) needs `expo-image-manipulator` and a native rebuild; not added yet.
- Taking several photos in a row: each tap on the camera adds one photo.
