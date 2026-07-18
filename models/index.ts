/**
 * Side-effect imports: register every Mongoose model before populate() in API routes.
 * Import via `import "@/models"` from lib/db.ts (or any entry that touches the DB).
 */
import "./User";
import "./Company";
import "./Category";
import "./Job";
import "./Application";
import "./JobSeekerProfile";
import "./Payment";
import "./Notification";
import "./ChatMessage";
import "./SavedJob";
import "./JobAlert";
import "./Lead";
import "./ContactMessage";
import "./Grievance";
import "./NewsletterSubscriber";
import "./OtpSession";
import "./RegistrationBypassSettings";
