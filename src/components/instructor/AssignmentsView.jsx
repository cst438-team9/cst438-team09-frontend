import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom'
import { confirmAlert } from 'react-confirm-alert'; // Import
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import { GRADEBOOK_URL } from '../../Constants';
import AssignmentAdd from './AssignmentAdd';
import AssignmentUpdate from './AssignmentUpdate';
import AssignmentGrade from './AssignmentGrade';
import Messages from '../Messages';


const AssignmentsView = () => {

  const [assignments, setAssignments] = useState([]);
  const [message, setMessage] = useState('');

  const location = useLocation();
  const { secNo, courseId, secId } = location.state;


  const fetchAssignments = async () => {
    setMessage('');

    try {
      const response = await fetch(`${GRADEBOOK_URL}/sections/${secNo}/assignments`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': sessionStorage.getItem("jwt"),
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setAssignments(data);
      } else {
        const body = await response.json();
        setMessage(body);
      }
    } catch (err) {
      setMessage(err);
    }
  }

  useEffect(() => {
    fetchAssignments()
  }, [secNo]);

  const deleteAssignment = (assignment) => {
    confirmAlert({
      title: 'Delete Assignment',
      message: `Are you sure you want to delete ${assignment.title}?`,
      buttons: [
        {
          label: 'Yes',
          onClick: async () => {
            setMessage('');
            try {
              const response = await fetch(`${GRADEBOOK_URL}/assignments/${assignment.id}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': sessionStorage.getItem('jwt'),
                },
              });
              if (response.ok) {
                fetchAssignments();
              } else {
                setMessage(await response.json());
              }
            } catch (err) {
              setMessage(err);
            }
          },
        },
        { label: 'No', onClick: () => {} },
      ],
    });
  };




  const headers = ['id', 'Title', 'Due Date', '', '', ''];

  return (
    <div>
      <Messages response={message} />
      <h2>{courseId}-{secId} Assignments</h2>
      <table>
        {assignments.length > 0 && (
          <thead>
            <tr>
              {headers.map((header, index) => (
              <th key={index}>{header}</th>
              ))}
            </tr>
          </thead>
          )}

        <tbody>
          {assignments.map((assignment) => (
            <tr key={assignment.id}>
              <td>{assignment.id}</td>
              <td>{assignment.title}</td>
              <td>{assignment.dueDate}</td>
              <td><AssignmentGrade assignment={assignment}/></td>
              <td><AssignmentUpdate editAssignment={assignment} onClose={fetchAssignments}/></td>
              <td><button onClick={() => deleteAssignment(assignment)}>Delete</button></td>
            </tr>
         ))}
        </tbody>
      </table>

      <AssignmentAdd secNo={secNo} onClose={fetchAssignments} />
    </div>
  );
}

export default AssignmentsView;
