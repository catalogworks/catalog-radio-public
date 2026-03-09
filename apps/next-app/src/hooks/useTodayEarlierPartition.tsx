interface ItemHasTimestamp {
  timestamp: string;
}

// Partitions items into today's and earlier items
export const useTodayEarlierPartition = <T extends ItemHasTimestamp>(
  feed?: T[],
) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaysItems =
    feed?.filter((item) => {
      if (!item.timestamp) return false;

      const itemDate = new Date(item.timestamp);
      itemDate.setHours(0, 0, 0, 0);

      // Check if the item date matches today's date
      return itemDate.getTime() === today.getTime();
    }) || [];

  const earlierItems =
    feed?.filter((item) => {
      if (!item.timestamp) return false;

      const itemDate = new Date(item.timestamp);
      itemDate.setHours(0, 0, 0, 0);

      // Check if the item date is before today
      return itemDate.getTime() < today.getTime();
    }) || [];

  return { todaysItems, earlierItems };
};
