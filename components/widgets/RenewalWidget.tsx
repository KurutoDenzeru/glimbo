export interface RenewalWidgetProps {
  monthTotal: string;
  activeCount: number;
  nextName: string;
  nextDate: string;
}

const RenewalWidget = {
  updateSnapshot(_props: RenewalWidgetProps) {},
};

export default RenewalWidget;
