// Utils
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

interface DraggableAreaProps {
  children: React.ReactNode;
}
const DraggableArea = ({ children }: DraggableAreaProps) => {
  return <DndProvider backend={HTML5Backend}>{children}</DndProvider>;
};

export default DraggableArea;
