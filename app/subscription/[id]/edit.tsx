import { Redirect, useLocalSearchParams } from 'expo-router';

export default function EditSubscriptionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={`/subscription/${id}`} />;
}
