import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const AssignmentAdd = ({ onClose, secNo }) => {

  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState({ title: '', dueDate: '' });
  const dialogRef = useRef();

  /*
   *  dialog for add assignment
   */
  const editOpen = () => {
    setMessage('');
    setAssignment({ ...assignment, secNo: secNo, title: '', dueDate: '' });
    // to be implemented.  invoke showModal() method on the dialog element.
    dialogRef.current.showModal();
  };

  const onChange = (event) => {
        setAssignment({ ...assignment, [event.target.name]: event.target.value });
    };


  const saveAssignment = async () => {
    if (!assignment.title.trim() || !assignment.dueDate) {
      setMessage('Title and due date are required.');
      return;
    }

    setMessage('');
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(assignment),
      });
      if (response.ok) {
        const data = await response.json();
        setMessage(`Assignment added. id = ${data.id}`);
        onClose();
      } else {
        setMessage(await response.json());
      }
    } catch (err) {
      setMessage(err);
    }
  };

  return (
    <>
      <button id="addAssignmentButton" onClick={editOpen}>Add Assignment</button>
      <dialog ref={dialogRef} >
        <h2>Add Assignment</h2>
        <Messages response={message} />
        <input id="assignmentTitle" type="text" name="title" placeholder="Assignment Title" value={assignment.title} onChange={onChange}/>
        <input id="assignmentDate" type="date" name="dueDate" value={assignment.dueDate} onChange={onChange}/>
        <button id="closeButton" type="button" onClick={() => dialogRef.current.close()}>Close</button>
        <button id="saveButton" type="button" onClick={saveAssignment}>Save</button>
      </dialog>
    </>
  )
}

export default AssignmentAdd;
