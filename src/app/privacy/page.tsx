import { Navigation, Footer } from "@/components";
import { appIconPreview } from "@/lib/seo-pages";

export const metadata = {
  title: "Privacy Policy",
  description: "CalorieCue Privacy Policy - Learn how we collect, use, and protect your data.",
  alternates: {
    canonical: "https://caloriecue.app/privacy",
  },
  openGraph: {
    images: [appIconPreview],
    title: "Privacy Policy | CalorieCue",
    description: "Learn how CalorieCue collects, uses, and protects your data.",
    url: "https://caloriecue.app/privacy",
    type: "website",
  },
  twitter: {
    card: "summary",
    images: [appIconPreview],
    title: "Privacy Policy | CalorieCue",
    description: "Learn how CalorieCue collects, uses, and protects your data.",
  },
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-28 pb-16 px-4">
        <article className="max-w-3xl mx-auto prose-custom">
          <h1>Privacy Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated December 26, 2026</p>

          <section>
            <h2>1. Introduction</h2>
            <p>
              Welcome to CalorieCue (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to protecting your privacy
              and ensuring the security of your personal information. This Privacy Policy explains how we
              collect, use, disclose, and safeguard your information when you use our mobile application
              and related services.
            </p>
          </section>

          <section>
            <h2>2. Information We Collect</h2>

            <h3>2.1 Information You Provide</h3>
            <ul>
              <li>Account details include an email address, a sign-in identifier and any name or profile photo you provide.</li>
              <li>Your profile can include a birth date, gender, height, weight, activity level, preferences and goals.</li>
              <li>Your records may include logged foods, nutrition, water, weight, workouts, fasting, progress photos and optional cycle entries.</li>
              <li>We use Apple transaction identifiers and subscription status to check paid access and restore purchases.</li>
            </ul>

            <h3>2.2 Information from Third-Party Authentication</h3>
            <p>When you sign in using Google or Apple:</p>
            <ul>
              <li><strong>Google Sign-In:</strong> We receive your email address, name, and profile picture (if available). We use Google&apos;s OAuth 2.0 for authentication only.</li>
              <li><strong>Apple Sign-In:</strong> We receive your email address (or a private relay email) and name (if you choose to share it).</li>
            </ul>
            <div className="my-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
              <strong className="text-primary">Important:</strong> We do NOT sell, share, or transfer your Google user data to any third parties.
              Your authentication data is used solely to identify your account and provide our services.
              Google Sign-In may use your IP address to estimate your general location for fraud prevention.
            </div>

            <h3>2.3 Voice input</h3>
            <p>
              When you start voice input, the microphone captures audio for Apple speech recognition.
              Processing can use Apple servers, depending on your device and language. You can review and
              edit the text before using it in a food entry or sending it to the Coach. CalorieCue does
              not save an audio recording in your account.
            </p>
            <h3>2.4 Photos and AI features</h3>
            <p>
              Meal scans and receipt scans use the image you select. Crop out faces, names and payment details.
              New scans can be saved to your account for your history. Earlier versions used shareable image
              URLs. Anyone who has one of those URLs may be able to open the image.
            </p>
            <p>
              Starting with version 2.9.9, you can choose which AI features may send data to Google Gemini.
              Depending on the feature, this can include a photo, corrections, cuisine preferences, your
              message and recent chat, foods, recipes, nutrition goals, or summaries of fasting and weight.
              If you use cycle insights, the request can include averages by cycle phase for nutrition,
              mood, energy, cravings and weight. Review your choices for each account and device in
              Settings → AI &amp; Data Sharing. In 2.9.9, guests can view a sample meal. Live scans require sign-in, eligibility and photo consent.
              Turning a feature off stops new requests on this device. It cannot undo earlier processing.
            </p>
            <p>
              Your account can store Coach conversations and feedback. Avoid including private details
              about other people in photos or messages.
            </p>
            <h3>2.5 Offline data</h3>
            <p>
              Your device can keep recent Diary entries and barcode results for offline use. Pending changes
              and scans can be sent to your account when the connection returns. Check sync status before
              removing the app or resetting your data.
            </p>
            <h3>2.6 Automatically collected information</h3>
            <ul>
              <li>Device information (device type, operating system)</li>
              <li>Usage events, such as which features you open, can include device and account identifiers</li>
              <li>App performance information, such as how long a request takes</li>
              <li>A notification token if you enable push notifications</li>
              <li>Our servers can store IP addresses and identifiers to count requests and limit abuse.
                For guest meal scans in older versions, the counter can include a device identifier. Usage events queued
                before sign-in may be linked to the account that signs in.</li>
            </ul>
            <h3>Eligibility and device verification in 2.9.9</h3>
            <p>
              Apple can share an age range and how it was established. You can decline. We use the
              result to check adult eligibility. Apple does not provide your exact birth date or an ID
              document through this check. Your profile birth date is stored separately.
            </p>
            <p>
              Cloudflare processes the connection IP address to determine the country of a request.
              We associate that country, the App Store region, the eligibility result and AI permission
              revisions with your sign-in session. We use Apple App Attest to check the app and retain
              a public key, its identifier and a counter with your account to prevent replay.
              Expired permissions cannot authorize a new request. Signing out does not erase the registered key.
            </p>
            <h3>2.7 Support and suggestions</h3>
            <p>
              Support requests can include your account reference, messages, replies, app version and build.
              Avoid including passwords or private health details. In 2.9.9, you can separately allow
              Google Gemini to help categorize a feature suggestion.
            </p>
          </section>

          <section>
            <h2>3. Apple Health Integration</h2>
            <p>
              You choose which categories CalorieCue can read and write. Apple Health can allow access to
              weight, water, active and resting energy, steps, workouts, sleep and menstrual flow. When
              enabled, CalorieCue can write nutrition, weight, water, workouts and active energy.
            </p>
            <p>
              We use this data for tracking, trends and activity adjustments. Some records, such as weights
              you import, can sync to your CalorieCue account. Your device keeps a record of recent sync
              operations to retry corrections. Older samples may need to be corrected directly in Apple Health.
              You can manage permissions in Health and change sync settings in CalorieCue. Deleting your
              CalorieCue account does not clear your Apple Health history.
            </p>
            <p>We do not use Apple Health data for advertising or marketing.</p>
          </section>

          <section>
            <h2>4. Third-Party Services</h2>

            <h3>4.1 Infrastructure Services</h3>
            <p>We use the following services to operate our app:</p>
            <ul>
              <li>Supabase provides sign-in, database and file storage services.</li>
              <li>For the iOS app, Google Gemini processes the requests described above. Google’s{" "}
                <a href="https://ai.google.dev/gemini-api/docs/usage-policies">abuse monitoring policy</a>{" "}
                describes a standard 55-day retention period for prompts, context and results.
                Google may review flagged activity. Withdrawing permission stops new requests
                for that feature on this account and device. It cannot recall earlier requests.</li>
              <li>Resend handles account messages, optional email and email forwarding.</li>
              <li>Vercel hosts the website. We use Google Analytics on public pages to understand site usage.</li>
            </ul>

            <h3>4.2 Nutrition Data Sources</h3>
            <p>We use the following nutrition sources. Check the original label when possible.</p>
            <ul>
              <li>
                <strong>USDA FoodData Central:</strong> U.S. Department of Agriculture public domain food composition
                database (<a href="https://fdc.nal.usda.gov" target="_blank" rel="noopener noreferrer">fdc.nal.usda.gov</a>)
              </li>
              <li>
                <strong>CalorieNinjas:</strong> Restaurant and branded food nutrition data
                (<a href="https://calorieninjas.com" target="_blank" rel="noopener noreferrer">calorieninjas.com</a>)
              </li>
              <li>
                <strong>Open Food Facts:</strong> Product data from Open Food Facts contributors under the{" "}
                <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>{" "}
                (<a href="https://openfoodfacts.org" target="_blank" rel="noopener noreferrer">openfoodfacts.org</a>)
              </li>
            </ul>
            <p>
              When you search for foods or scan barcodes, queries may be sent to these services to retrieve
              nutritional information. Our servers can temporarily cache searches and results.
              Avoid putting personal details in a search.
            </p>
          </section>

          <section>
            <h2>5. How We Use Your Information</h2>
            <p>We use the collected information to:</p>
            <ul>
              <li>Provide and maintain our services</li>
              <li>Create and manage your account</li>
              <li>Track your nutrition and fitness progress</li>
              <li>Provide personalized recommendations and AI coaching</li>
              <li>Process voice recordings for food logging (converted to text only)</li>
              <li>Analyze meal photos for nutritional estimates using AI</li>
              <li>Cache barcode data locally for faster offline lookups</li>
              <li>Send you relevant notifications (with your consent)</li>
              <li>Measure how people use features and identify failed or slow requests</li>
              <li>Select offers using your account and subscription history and send them to your email address. If birthday messages are enabled, we use your birth date to time them. You can opt out using the unsubscribe link in a promotional email.</li>
              <li>Respond to your inquiries and support requests</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2>6. Data Storage and Security</h2>
            <p>
              Your data is stored securely using Supabase, a trusted cloud database provider with
              enterprise-grade security. We implement appropriate technical and organizational measures
              to protect your personal information, including:
            </p>
            <ul>
              <li>Encryption of data in transit and at rest</li>
              <li>Secure authentication protocols</li>
              <li>Regular security assessments</li>
              <li>Access controls and monitoring</li>
            </ul>
          </section>

          <section>
            <h2>7. Data Sharing and Disclosure</h2>
            <p>
              If you join an accountability group, other members may see your profile, shared activity and leaderboard entries according to your settings. A Diary link lets anyone with the link view the shared food and nutrition entries. The date
              range moves with the day, so new entries can become visible. The link stays active until it
              expires or you revoke it. Someone who opened it may keep a copy.
            </p>
            <p>We do NOT sell your personal information. We may share your information only in the following circumstances:</p>
            <ul>
              <li><strong>Service Providers:</strong> With trusted third-party services that help us operate our app (e.g., cloud hosting, analytics).</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety.</li>
              <li><strong>With Your Consent:</strong> When you explicitly agree to share your data.</li>
            </ul>
          </section>

          <section>
            <h2>8. Your Rights and Choices</h2>
            <p>
              In 2.9.9, open Data &amp; Privacy under Profile → Settings for Export Data and Delete Account.
              During setup, use Account access. If you decline Apple verification, you can still log
              meals manually. Deleting your account or losing access to AI does not cancel an Apple
              subscription. Manage it separately with Apple.
            </p>
            <p>You have the right to:</p>
            <ul>
              <li><strong>Access:</strong> Request a copy of your personal data.</li>
              <li><strong>Correction:</strong> Update or correct inaccurate information.</li>
              <li><strong>Deletion:</strong> Request deletion of your account and associated data.</li>
              <li><strong>Data Portability:</strong> Export your data in a portable format.</li>
              <li><strong>Opt-out:</strong> Disable notifications or withdraw consent at any time.</li>
            </ul>
            <p>
              To exercise these rights, please contact us at{" "}
              <a href="mailto:privacy@caloriecue.app">privacy@caloriecue.app</a>
            </p>
          </section>

          <section>
            <h2>9. Data Retention</h2>
            <p>
              We retain your personal information for as long as your account is active or as needed to
              provide our services. Our account deletion policy requires removal of personal data within
              30 days of account deletion, except where retention is required by law or for legitimate business purposes.
              Storage cleanup can fail or be delayed, leaving files or deletion records after account access ends.
              Please contact <a href="mailto:support@caloriecue.app">support@caloriecue.app</a> to check
              a deletion or report a file that remains accessible. Separate provider security logs
              can remain longer, as described above.
            </p>
          </section>

          <section>
            <h2>10. Children&apos;s Privacy</h2>
            <p>
              Tracking and AI in version 2.9.9 are intended for adults aged 18 and older.
              Existing users who have completed setup can open Home, use Diary and export records
              without an Apple age check. AI features, new trials and purchases require eligibility.
              Earlier versions may have accepted ages 13–17.
              CalorieCue is not intended for children under 13 years of age. We do not knowingly collect
              personal information from children under 13. If we discover that we have collected personal
              information from a child under 13, we will delete it immediately.
            </p>
          </section>

          <section>
            <h2>11. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes by
              posting the new Privacy Policy on this page and updating the &quot;Last updated&quot; date. We
              encourage you to review this Privacy Policy periodically.
            </p>
          </section>

          <section>
            <h2>12. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <ul>
              <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:privacy@caloriecue.app">privacy@caloriecue.app</a>
              </li>
              <li>
                <strong>Website:</strong>{" "}
                <a href="https://caloriecue.app">https://caloriecue.app</a>
              </li>
            </ul>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
