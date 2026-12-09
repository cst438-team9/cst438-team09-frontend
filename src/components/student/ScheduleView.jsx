import { useState } from 'react';
import { confirmAlert } from 'react-confirm-alert'; // Import
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import { REGISTRAR_URL } from '../../Constants';
import SelectTerm from '../SelectTerm';
import Messages from '../Messages';

const ScheduleView = () => {

  // student views their class schedule for a given term

  const [enrollments, setEnrollments] = useState([]);
  const [message, setMessage] = useState('');
  const [term, setTerm] = useState({});

  const prefetchEnrollments = ({ year, semester }) => {
    setTerm({ year, semester });
    fetchEnrollments(year, semester);
  }

  const fetchEnrollments = async (year, semester) => {
    try {
      const response = await fetch(`${REGISTRAR_URL}/enrollments?year=${year}&semester=${semester}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': sessionStorage.getItem('jwt'),
          },
        }
      );


      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
        setMessage('');
        return true;
      } else {
        const body = await response.json();
        setMessage(body);
        return false;
      }
    } catch (err) {
      setMessage(err.message);
      return false;
    }
  }

  // Drop the selected enrollment.
  const dropCourse = async (enrollmentId) => {
    try {
      const response = await fetch(
          `${REGISTRAR_URL}/enrollments/${enrollmentId}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': sessionStorage.getItem('jwt'),
            },
          }
      );

      if (response.ok) {
        const refreshed = await fetchEnrollments(term.year, term.semester);

        if (refreshed) {
          setMessage('Course dropped successfully.');
        }
      } else {
        const body = await response.json();
        setMessage(body);
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Confirm before dropping the course.
  const confirmDrop = (enrollment) => {
    confirmAlert({
      title: 'Confirm to Delete',
      message: `Do you really want to drop ${enrollment.courseId}?`,
      buttons: [
        {
          label: 'Yes',
          onClick: () => dropCourse(enrollment.enrollmentId)
        },
        {
          label: 'No'
        }
      ]
    });
  }

  const headings = ["enrollmentId", "secNo", "courseId", "secId", "building", "room", "times", ""];

  return (
    <div>
      <Messages response={message} />
      <SelectTerm buttonText="Get Schedule" onClick={prefetchEnrollments} />
      <table>
        <thead>
        <tr>
          {headings.map((heading, index) => (
              <th key={index}>{heading}</th>
          ))}
        </tr>
        </thead>

        <tbody>
        {enrollments.map(enrollment => (
            <tr key={enrollment.enrollmentId}>
              <td>{enrollment.enrollmentId}</td>
              <td>{enrollment.sectionNo}</td>
              <td>{enrollment.courseId}</td>
              <td>{enrollment.sectionId}</td>
              <td>{enrollment.building}</td>
              <td>{enrollment.room}</td>
              <td>{enrollment.times}</td>
              <td>
                <button onClick={() => confirmDrop(enrollment)}>
                  Drop
                </button>
              </td>
            </tr>
        ))}
        </tbody>
      </table>
    </div>
  );
}

export default ScheduleView;