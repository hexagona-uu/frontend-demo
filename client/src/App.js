import "./App.css";
import ActivitySection from "./bricks/ActivitySection";
import AvailabilitySection from "./bricks/AvailabilitySection";
import ScheduleSection from "./bricks/ScheduleSection";
import { useState } from "react";

function App() {
  const [activityList, setActivityList] = useState([]);
  const [availabilityList, setAvailabilityList] = useState([]);
  const [scheduleList, setScheduleList] = useState([]);

  return (
    <div className="App">
      <div><ActivitySection activityList={activityList} setActivityList={setActivityList} /></div>
      <div><AvailabilitySection availabilityList={availabilityList} setAvailabilityList={setAvailabilityList} /></div>
      <div><ScheduleSection scheduleList={scheduleList} setScheduleList={setScheduleList} activityList={activityList} availabilityList={availabilityList} /></div>
    </div>
  );
}

export default App;
