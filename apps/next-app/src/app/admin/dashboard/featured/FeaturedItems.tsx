// Components
import { FeaturedItem } from "./FeaturedItem/FeaturedItem";
import { CustomError } from "@/components/CustomError";

// Utils
import { getFeaturedItems } from "@/utils/admin";

export const FeaturedItems = async () => {
  try {
    const { featuredItems } = await getFeaturedItems();

    return (
      <div className="flex flex-col gap-4">
        {featuredItems.map((item) => (
          <FeaturedItem key={item.id} item={item} />
        ))}
      </div>
    );
  } catch (error) {
    return <CustomError error="Error fetching featured items" />;
  }
};
