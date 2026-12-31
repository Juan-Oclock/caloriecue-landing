import { Navigation, Footer } from "@/components";
import { appIconPreview } from "@/lib/seo-pages";

export const metadata = {
  title: "Terms of Service",
  description: "CalorieCue Terms of Service - Terms and conditions for using our app.",
  alternates: {
    canonical: "https://caloriecue.app/terms",
  },
  openGraph: {
    images: [appIconPreview],
    title: "Terms of Service | CalorieCue",
    description: "Terms and conditions for using the CalorieCue app.",
    url: "https://caloriecue.app/terms",
    type: "website",
  },
  twitter: {
    card: "summary",
    images: [appIconPreview],
    title: "Terms of Service | CalorieCue",
    description: "Terms and conditions for using the CalorieCue app.",
  },
};

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-28 pb-16 px-4">
        <article className="max-w-3xl mx-auto prose-custom">
          <h1>Terms of Service</h1>
          <p className="text-muted-foreground mb-8">Last updated December 26, 2026</p>

          <section>
            <h2>1. Acceptance of Terms</h2>
            <p>
              By downloading, installing, or using CalorieCue (&quot;the App&quot;), you agree to be bound by these
              Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, please do not use the App.
            </p>
          </section>

          <section>
            <h2>2. Description of Service</h2>
            <p>
              CalorieCue is a nutrition and calorie tracking application that helps users monitor their
              food intake, track macronutrients, set fitness goals, and receive AI-powered nutrition
              recommendations. The App is intended for informational and educational purposes only.
            </p>
            <p className="mt-4">Key features of CalorieCue include:</p>
            <ul>
              <li>Barcode scanning for packaged foods</li>
              <li>AI-powered meal photo analysis</li>
              <li>Voice food logging (speak to log meals)</li>
              <li>Meal planning and saved meals</li>
              <li>Restaurant and branded food database</li>
              <li>Data export in CSV and JSON formats</li>
              <li>Offline barcode scanning with local cache</li>
              <li>AI Coach (Cue) for personalized nutrition guidance</li>
            </ul>
          </section>

          <section>
            <h2>3. User Accounts</h2>
            <h3>3.1 Account Creation</h3>
            <p>
              To use certain features of the App, you must create an account. You may register using
              your email address or through third-party authentication services (Google, Apple).
            </p>

            <p>
              In version 2.9.9, new account setup is for adults aged 18 and older. Returning users
              who completed setup can still sign in, log meals manually, view Diary and manage their
              accounts if they decline Apple age verification or Apple cannot confirm their age.
            </p>
            <p>
              AI features, new trials and purchases in 2.9.9 require an eligible account, a supported
              App Store and connection region, internet access and a compatible device running iOS or
              iPadOS 26.2 or later. Apple must confirm an age range of 18 or older. You choose separately
              whether to share data with Google Gemini. See our <a href="/privacy">Privacy Policy</a>.
            </p>

            <h3>3.2 Account Responsibilities</h3>
            <ul>
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>You must provide accurate and complete information during registration.</li>
              <li>You are responsible for all activities that occur under your account.</li>
              <li>You must notify us immediately of any unauthorized use of your account.</li>
            </ul>
          </section>

          <section>
            <h2>4. Subscription Terms</h2>

            <h3>4.1 Free Trial</h3>
            <p>
              Eligible users may be offered a 7-day in-app Premium trial. If you start this trial
              without confirming an App Store subscription, it ends automatically without a charge.
              An App Store trial is part of a subscription and renews at the displayed price unless canceled.
            </p>

            <h3>4.2 Premium Subscription</h3>
            <p>
              Premium is available monthly or yearly. Check the App Store confirmation screen for
              your local price, billing period, trial dates and renewal terms before confirming.
            </p>

            <h3>4.3 Introductory Offer</h3>
            <p>
              Introductory offers depend on eligibility and availability. If you qualify, the
              purchase screen shows the offer period, introductory price and regular renewal price.
            </p>

            <h3>4.4 Billing &amp; Renewal</h3>
            <ul>
              <li>Apple charges your account when you confirm a purchase or when an App Store free trial ends</li>
              <li>Subscriptions automatically renew unless canceled at least 24 hours before the end of the current period</li>
              <li>Your account will be charged for renewal within 24 hours prior to the end of the current period</li>
            </ul>

            <h3>4.5 Managing Your Subscription</h3>
            <p>
              You can manage or cancel your subscription at any time through your Apple ID Account Settings:
            </p>
            <ol>
              <li>Go to Settings &gt; [Your Name] &gt; Subscriptions</li>
              <li>Tap CalorieCue</li>
              <li>Choose &quot;Cancel Subscription&quot; or modify your plan</li>
            </ol>

            <p>
              Deleting your account or losing access to AI does not cancel an Apple subscription.
              To avoid renewal, cancel at least 24 hours before an App Store trial or billing period ends.
            </p>

            <h3>4.6 Premium Features</h3>
            <p>
              Premium includes higher scan and AI Coach limits, voice logging, more saved meals
              and full Diary history. Premium does not override AI eligibility or sharing choices.
            </p>

            <h3>4.7 Refunds</h3>
            <p>
              All purchases are processed through Apple. Refund requests must be submitted directly to Apple
              through their support channels at{" "}
              <a href="https://reportaproblem.apple.com" target="_blank" rel="noopener noreferrer">
                https://reportaproblem.apple.com
              </a>
            </p>
          </section>

          <section>
            <h2>5. Voice Recording Consent</h2>
            <p>
              By using the voice food logging feature, you consent to the following:
            </p>
            <ul>
              <li>Your device&apos;s microphone will be accessed to capture audio when you initiate voice logging.</li>
              <li>Audio is processed in real-time to convert your speech to text.</li>
              <li>No audio recordings are permanently stored; only the transcribed text is saved to your food diary.</li>
              <li>Voice data is processed solely for the purpose of logging food entries.</li>
            </ul>
            <p className="mt-4">
              You can revoke microphone access at any time through your device settings, which will disable
              the voice logging feature.
            </p>
          </section>

          <section>
            <h2>6. Acceptable Use</h2>
            <p>You agree NOT to:</p>
            <ul>
              <li>Use the App for any unlawful purpose or in violation of any laws.</li>
              <li>Attempt to gain unauthorized access to the App or its systems.</li>
              <li>Interfere with or disrupt the App&apos;s operation.</li>
              <li>Upload malicious code, viruses, or harmful content.</li>
              <li>Impersonate another person or entity.</li>
              <li>Collect or harvest data from other users without consent.</li>
              <li>Use the App to spam or send unsolicited communications.</li>
            </ul>
          </section>

          <section>
            <h2>7. Health Disclaimer</h2>
            <div className="my-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
              <strong className="text-amber-600">Important:</strong> CalorieCue is NOT a substitute for
              professional medical advice, diagnosis, or treatment. The nutritional information,
              recommendations, and AI-generated suggestions provided by the App are for informational
              purposes only.
            </div>
            <ul>
              <li>Always consult a qualified healthcare provider before starting any diet or nutrition program.</li>
              <li>Do not disregard professional medical advice based on information from this App.</li>
              <li>Nutritional data may not be 100% accurate and should be used as estimates.</li>
              <li>AI recommendations are generated automatically and may not be suitable for everyone.</li>
            </ul>
          </section>

          <section>
            <h2>8. Intellectual Property</h2>
            <p>
              All content, features, and functionality of the App, including but not limited to text,
              graphics, logos, icons, images, and software, are the exclusive property of CalorieCue
              and are protected by copyright, trademark, and other intellectual property laws.
            </p>
            <p>
              You are granted a limited, non-exclusive, non-transferable license to use the App for
              personal, non-commercial purposes in accordance with these Terms.
            </p>
          </section>

          <section>
            <h2>9. User Content</h2>
            <p>
              You retain ownership of any content you submit to the App (e.g., food logs, photos).
              By submitting content, you grant us a non-exclusive, worldwide, royalty-free license
              to use, process, and store such content solely to provide and improve our services.
            </p>
          </section>

          <section>
            <h2>10. Third-Party Services</h2>
            <p>
              The App may integrate with third-party services (e.g., Google Sign-In, Apple Sign-In).
              Your use of these services is subject to their respective terms and privacy policies.
              We are not responsible for the practices of third-party services.
            </p>
          </section>

          <section>
            <h2>11. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, CALORIECUE AND ITS AFFILIATES SHALL NOT BE
              LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES,
              INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul>
              <li>Loss of profits, data, or goodwill</li>
              <li>Service interruption or computer damage</li>
              <li>Any damages resulting from reliance on nutritional information</li>
              <li>Any health-related consequences from using the App</li>
            </ul>
          </section>

          <section>
            <h2>12. Disclaimer of Warranties</h2>
            <p>
              THE APP IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND,
              EITHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE APP WILL BE UNINTERRUPTED,
              ERROR-FREE, OR COMPLETELY SECURE.
            </p>
          </section>

          <section>
            <h2>13. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account and access to the App at
              any time, with or without cause, with or without notice. Upon termination, your
              right to use the App will immediately cease.
            </p>
          </section>

          <section>
            <h2>14. Changes to Terms</h2>
            <p>
              We may modify these Terms at any time. We will notify you of significant changes by
              posting the updated Terms in the App or on our website. Your continued use of the
              App after changes constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section>
            <h2>15. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the
              jurisdiction in which CalorieCue operates, without regard to conflict of law principles.
            </p>
          </section>

          <section>
            <h2>16. Contact Information</h2>
            <p>
              If you have any questions about these Terms, please contact us:
            </p>
            <ul>
              <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:legal@caloriecue.app">legal@caloriecue.app</a>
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
