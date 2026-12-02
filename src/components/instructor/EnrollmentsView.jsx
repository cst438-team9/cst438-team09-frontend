import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const EnrollmentsView = () => {

  const [enrollments, setEnrollments] = useState([]);
  const [message, setMessage] = useState('');

  const location = useLocation();
  const { secNo, courseId, secId } = location.state;

  useEffect(() => {
    const fetchEnrollments = async () => {
      setMessage('');
      setEnrollments([]);
      try {
        const response = await fetch(`${GRADEBOOK_URL}/sections/${secNo}/enrollments`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': sessionStorage.getItem('jwt'),
            },
          },
        );
        if (response.ok) {
          const data = await response.json();
          setEnrollments(data);
        } else {
          const body = await response.json();
          setMessage(body);
        }
      } catch (err) {
        setMessage(err.message);
      }
    };
    fetchEnrollments();
  }, [secNo]);

  const gradeChange = (event, enrollmentId) => {
    const grade = event.target.value;
    setEnrollments(enrollments.map((enrollment) => enrollment.enrollmentId === enrollmentId
      ? { ...enrollment, grade: grade === '' ? null : grade }
      : enrollment));
  };

  const saveGrades = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await fetch(`${GRADEBOOK_URL}/enrollments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(enrollments),
      });
      if (response.ok) {
        setMessage('grades saved');
      } else {
        setMessage(await response.json());
      }
    } catch (err) {
      setMessage(err.message);
    }
  };

  const headers = ['enrollment id', 'student id', 'name', 'email', 'grade'];
  const finalGrades = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];

  return (
    <>
      <h3> {courseId}-{secId} Enrollments</h3>
      <Messages response={message} />
      <form onSubmit={saveGrades}>
        <table>
          <thead>
            <tr>
              {headers.map((header) => (<th key={header}>{header}</th>))}
            </tr>
          </thead>
          <tbody>
            {enrollments.map((enrollment) => (
              <tr key={enrollment.enrollmentId}>
                <td>{enrollment.enrollmentId}</td>
                <td>{enrollment.studentId}</td>
                <td>{enrollment.name}</td>
                <td>{enrollment.email}</td>
                <td>
                  <select
                    aria-label={`final grade for ${enrollment.name}`}
                    value={enrollment.grade ?? ''}
                    onChange={(event) => gradeChange(event, enrollment.enrollmentId)}>
                    <option value="">Not graded</option>
                    {finalGrades.map((grade) => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="submit" disabled={enrollments.length === 0}>Save</button>
      </form>
    </>
  );
}

export default EnrollmentsView;
