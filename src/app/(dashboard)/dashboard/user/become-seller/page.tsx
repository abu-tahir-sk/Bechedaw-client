import { BecomeSellerContent } from "@/components/become-seller";

/**
 * Spec route: /dashboard/user/become-seller
 * Buyers apply to sell (or check an existing application) straight from their
 * dashboard — same flow as the public `/become-seller` page.
 */
export default function UserBecomeSellerPage() {
  return (
    <div className="max-w-5xl">
      <BecomeSellerContent />
    </div>
  );
}
