# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Build and open the app (a development build with `expo-dev-client`, not Expo Go)

   ```bash
   npm run ios       # expo run:ios, simulator or a connected iPhone
   npm run android   # expo run:android
   ```

   The first run compiles the native app, which takes a few minutes. Rebuild after adding or upgrading a package with native code. For everyday edits, start only the JavaScript server and open the installed app:

   ```bash
   npx expo start --dev-client
   ```

   On a phone, set `EXPO_PUBLIC_API_BASE_URL` in `.env.local` to the Mac's address on the Wi-Fi network (for example `http://192.168.0.140:8000/api`), not `localhost`, and run Django with `runserver 0.0.0.0:8000`.

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Builds (EAS and TestFlight)

Builds run on Expo's servers under the Infinity Expo account (`infinityinsuranceplc`, project `rent-trace`) until RentTrace has its own. `eas.json` has three profiles: `development` (dev client, internal), `preview` (TestFlight) and `production`. Build numbers come from EAS.

One-time, by a person (they need the Apple login):

1. **App Store Connect:** create an app record with bundle id `com.renttrace.mobile` under the Apple team used for builds.
2. **Variables:** set what the build needs, once per environment, for example
   `eas env:create --environment preview --name EXPO_PUBLIC_API_BASE_URL --value https://<api host>/api --visibility plaintext`,
   and the same for `EXPO_PUBLIC_API_KEY`, `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`).
3. **First iOS build:** `yarn preview:ios` (`eas build --platform ios --profile preview`). EAS asks you to sign in to Apple and creates the distribution certificate, provisioning profile and the push key. Say yes to push notifications.
4. **Send to TestFlight:** `yarn submit:ios` (`eas submit --platform ios --latest`). Add testers in App Store Connect.

Push needs a real iPhone build: it does not work in a simulator. Android push also needs a Firebase `google-services.json`, which is not set up yet.
