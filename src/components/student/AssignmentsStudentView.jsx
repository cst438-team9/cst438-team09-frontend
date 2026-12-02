import { useState } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import SelectTerm from '../SelectTerm';
import Messages from '../Messages';

const AssignmentsStudentView = () => {

    const [message, setMessage] = useState('');
    const [assignments, setAssignments] = useState([]);

    const fetchData = async ({ year, semester }) => {
        try {
            const response = await fetch(
                `${GRADEBOOK_URL}/assignments?year=${year}&semester=${semester}`,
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
                setAssignments(data);
                setMessage('');
            } else {
                const rc = await response.json();
                setAssignments([]);
                setMessage(rc);
            }
        } catch (err) {
            setAssignments([]);
            setMessage(err.message);
        }
    }

    const headers = ['Course', 'Title', 'DueDate', 'Score'];

    return (
        <>
            <h3>Assignments</h3>
            <Messages response={message} />

            <SelectTerm
                buttonText="Get Assignments"
                onClick={fetchData}
            />

            <table>
                <thead>
                <tr>
                    {headers.map((header, index) => (
                        <th key={index}>{header}</th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {assignments.map(assignment => (
                    <tr key={assignment.assignmentId}>
                        <td>{assignment.courseId}</td>
                        <td>{assignment.title}</td>
                        <td>{assignment.dueDate}</td>
                        <td>{assignment.score ?? 'Not graded'}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </>
    );
}

export default AssignmentsStudentView;