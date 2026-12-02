import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const AssignmentGrade = ({ assignment }) => {

  const [message, setMessage] = useState('');
  const [grades, setGrades] = useState([]);
  const dialogRef = useRef();


  const editOpen = () => {
    setMessage('');
    setGrades([]);
    fetchGrades(assignment.id);
    dialogRef.current.showModal();
  };

  const editClose = () => {
    dialogRef.current.close();
  };

  const fetchGrades = async (assignmentId) => {
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments/${assignmentId}/grades`,
        {
          method: 'GET',
          headers: {
            'Authorization': sessionStorage.getItem('jwt'),
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setGrades(data);
      } else {
        setMessage(data);
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  const gradeChange = (event, gradeId) => {
    const score = event.target.value;
    setGrades(grades.map((grade) => grade.gradeId === gradeId
      ? { ...grade, score: score === '' ? null : Number(score) }
      : grade));
  };

  const saveGrades = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await fetch(`${GRADEBOOK_URL}/grades`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(grades),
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

  const headers = ['gradeId', 'student name', 'student email', 'score'];

  return (
    <>
      <button id="gradeButton" onClick={editOpen}>Grade</button>
      <dialog ref={dialogRef}>
        <h3>{assignment.title} Grades</h3>
        <Messages response={message} />
        <form onSubmit={saveGrades}>
          <table>
            <thead>
              <tr>
                {headers.map((header) => (<th key={header}>{header}</th>))}
              </tr>
            </thead>
            <tbody>
              {grades.map((grade) => (
                <tr key={grade.gradeId}>
                  <td>{grade.gradeId}</td>
                  <td>{grade.studentName}</td>
                  <td>{grade.studentEmail}</td>
                  <td>
                    <input type="number" min="0" max="100" step="1"
                      aria-label={`score for ${grade.studentName}`}
                      value={grade.score ?? ''}
                      onChange={(event) => gradeChange(event, grade.gradeId)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={editClose}>Close</button>
          <button type="submit" disabled={grades.length === 0}>Save</button>
        </form>
      </dialog>
    </>
  );
}

export default AssignmentGrade;
