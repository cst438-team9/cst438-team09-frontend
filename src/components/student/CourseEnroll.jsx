import { useState, useEffect } from 'react';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { REGISTRAR_URL } from '../../Constants';
import Messages from '../Messages';

const CourseEnroll = () => {

  const [sections, setSections] = useState([]);
  const [message, setMessage] = useState('');

  const fetchSections = async () => {
    try {
      const response = await fetch(`${REGISTRAR_URL}/sections/open`,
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
        setSections(data);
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

  useEffect(() => {
    fetchSections();
  }, []);

  // Enroll the student in the selected section.
  const addCourse = async (sectionNo) => {
    try {
      const response = await fetch(
          `${REGISTRAR_URL}/enrollments/sections/${sectionNo}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': sessionStorage.getItem('jwt'),
            },
          }
      );

      if (response.ok) {
        const refreshed = await fetchSections();

        if (refreshed) {
          setMessage('Course added successfully.');
        }
      } else {
        const body = await response.json();
        setMessage(body);
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Confirm enrollment before sending the POST request.
  const confirmAdd = (section) => {
    confirmAlert({
      title: 'Confirm Enrollment',
      message: `Do you want to enroll in ${section.courseId}?`,
      buttons: [
        {
          label: 'Yes',
          onClick: () => addCourse(section.secNo)
        },
        {
          label: 'No'
        }
      ]
    });
  }

  const headers = [
    'section No', 'year', 'semester', 'course Id',
    'section', 'title', 'building', 'room',
    'times', 'instructor', ''
  ];

  return (
      <div>
        <Messages response={message} />
        <h3>Open Sections Available for Enrollment</h3>

        <table>
          <thead>
          <tr>
            {headers.map((header, index) => (
                <th key={index}>{header}</th>
            ))}
          </tr>
          </thead>

          <tbody>
          {sections.map(section => (
              <tr key={section.secNo}>
                <td>{section.secNo}</td>
                <td>{section.year}</td>
                <td>{section.semester}</td>
                <td>{section.courseId}</td>
                <td>{section.secId}</td>
                <td>{section.title}</td>
                <td>{section.building}</td>
                <td>{section.room}</td>
                <td>{section.times}</td>
                <td>{section.instructorName}</td>
                <td>
                  <button onClick={() => confirmAdd(section)}>
                    Add
                  </button>
                </td>
              </tr>
          ))}
          </tbody>
        </table>

        {sections.length === 0 && (
            <p>No sections available for enrollment.</p>
        )}
      </div>
  );
}

export default CourseEnroll;